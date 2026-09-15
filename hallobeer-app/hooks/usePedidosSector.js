import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { marcarPedidoListo, rechazarPedido, actualizarEstadoPedido } from '../services';
import { useModal } from '@/components';
import * as Haptics from 'expo-haptics';

/**
 * Hook genérico para la gestión de comandas por sector (Barra / Cocina).
 * @param {'bebida' | 'plato'} tipoSector - Tipo de producto filtrado por el sector.
 */
export function usePedidosSector(tipoSector = 'bebida') {
  const isBar = tipoSector === 'bebida';
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const { showSuccess, showConfirm, modalElement } = useModal();

  const cargarPedidos = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, perfiles:cliente_registrado_id(nombre, apellido), mesas:mesa_id(numero), pedido_items:pedido_items(cantidad, estado, productos:producto_id(id, nombre, tipo))')
        .in('estado', ['confirmado', 'en_preparacion'])
        .order('created_at', { ascending: true });

      if (error || !data) {
        setPedidos([]);
        return;
      }

      const formateados = data
        .map((pedido) => {
          const detalle = (pedido.pedido_items || [])
            .map((pedidoItem) => ({
              nombre: pedidoItem.productos?.nombre || 'Producto',
              cantidad: pedidoItem.cantidad || 0,
              tipo: pedidoItem.productos?.tipo || tipoSector,
              estado: pedidoItem.estado || 'pendiente',
            }))
            .filter((item) => item.tipo === tipoSector && item.cantidad > 0 && item.estado !== 'listo');

          if (!detalle.length) return null;

          const resumenText = detalle.map((item) => `${item.cantidad}x ${item.nombre}`).join(', ');

          return {
            id: pedido.id,
            estado: pedido.estado,
            mesa_numero: pedido.mesas?.numero || '1',
            bebidas_resumen: resumenText,
            platos_resumen: resumenText,
            cliente: `${pedido.perfiles?.nombre || 'Mesa'} ${pedido.perfiles?.apellido || ''}`,
            foto_url: isBar
              ? 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=150'
              : 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150',
            tiempo_transcurrido: 'En marcha',
            detalle,
          };
        })
        .filter(Boolean);

      setPedidos(formateados);
    } catch (err) {
      console.error(`Error al cargar comanda de ${tipoSector}:`, err);
      setPedidos([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarPedidos();

    const channelName = isBar ? 'bebidas-bar-realtime' : 'comidas-cocina-realtime';
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        () => {
          cargarPedidos(false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tipoSector]);

  const pedidosFiltrados = useMemo(() => {
    return pedidos.filter((p) => {
      const termino = busqueda.toLowerCase().trim();
      const resumen = isBar ? p.bebidas_resumen : p.platos_resumen;
      return (
        !termino ||
        p.mesa_numero?.toString().includes(termino) ||
        resumen?.toLowerCase().includes(termino) ||
        p.cliente?.toLowerCase().includes(termino)
      );
    });
  }, [pedidos, busqueda, isBar]);

  const handleTomarPedido = (pedido) => {
    const titulo = isBar ? 'Aceptar Bebidas' : 'Aceptar Comanda';
    const mensaje = isBar
      ? `¿Empezar la preparación de los tragos/cervezas de la Mesa #${pedido.mesa_numero}?`
      : `¿Empezar la preparación de la comanda de la Mesa #${pedido.mesa_numero}?`;
    const acceptText = isBar ? '🍺 Empezar a Preparar' : '✓ Notificar al Mozo';

    showConfirm(
      titulo,
      mensaje,
      {
        acceptText,
        onAccept: async () => {
          await actualizarEstadoPedido({ pedidoId: pedido.id, estado: 'en_preparacion' });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            isBar ? '¡Barra en marcha!' : '¡Comanda en marcha!',
            isBar ? 'Comenzó la preparación de bebidas.' : 'Comenzó la preparación en cocina.'
          );
          setPedidos((prev) =>
            prev.map((item) => (item.id === pedido.id ? { ...item, estado: 'en_preparacion' } : item))
          );
        },
      }
    );
  };

  const handleMarcarListo = (pedido) => {
    const titulo = isBar ? 'Bebidas Listas en Barra' : 'Comida Lista';
    const mensaje = isBar
      ? `¿Confirmar que los tragos/cervezas de Mesa #${pedido.mesa_numero} están listos en la barra?`
      : `¿Confirmar que la comanda de la Mesa #${pedido.mesa_numero} está lista para retirar de cocina?`;
    const acceptText = isBar ? '🍺 Notificar al Mozo' : '✓ Notificar al Mozo';

    showConfirm(
      titulo,
      mensaje,
      {
        acceptText,
        onAccept: async () => {
          await marcarPedidoListo({ pedidoId: pedido.id, mesaNumero: pedido.mesa_numero, tipoSector });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            isBar ? '¡Barra Notificada!' : '¡Comanda Lista!',
            isBar
              ? `Se notificó al mozo para retirar las bebidas de la Mesa #${pedido.mesa_numero}.`
              : `Se notificó al mozo para retirar los platos de la Mesa #${pedido.mesa_numero}.`
          );
          setPedidos((prev) => prev.filter((item) => item.id !== pedido.id));
        },
      }
    );
  };

  const handleRechazarPedido = (pedido) => {
    const titulo = isBar ? 'Rechazar Bebidas' : 'Rechazar Plato';
    const mensaje = isBar
      ? `¿Confirmar que deseas rechazar la comanda de bebidas de la Mesa #${pedido.mesa_numero}?`
      : `¿Confirmar que deseas rechazar la comanda de la Mesa #${pedido.mesa_numero}?`;

    showConfirm(
      titulo,
      mensaje,
      {
        acceptText: 'Rechazar',
        onAccept: async () => {
          await rechazarPedido({ pedidoId: pedido.id, mesaNumero: pedido.mesa_numero });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            'Comanda Rechazada',
            isBar ? 'Se canceló la preparación de las bebidas' : 'Se canceló la preparación de la comanda'
          );
          setPedidos((prev) => prev.filter((item) => item.id !== pedido.id));
        },
      }
    );
  };

  return {
    pedidosFiltrados,
    bebidasFiltradas: pedidosFiltrados,
    comidasFiltradas: pedidosFiltrados,
    totalPedidos: pedidos.length,
    totalBebidas: pedidos.length,
    totalComidas: pedidos.length,
    loading,
    busqueda,
    setBusqueda,
    handleTomarPedido,
    handleMarcarListo,
    handleRechazarPedido,
    recargar: cargarPedidos,
    modalElement,
  };
}
