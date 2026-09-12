import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { marcarPedidoListo } from '../services/orderService';
import { useModal } from '../components/modal';
import * as Haptics from 'expo-haptics';

export function useBebidasBar() {
  const [bebidas, setBebidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();

  const cargarBebidas = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, perfiles:cliente_registrado_id(nombre, apellido), mesas:mesa_id(numero), pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo))')
        .eq('estado', 'confirmado')
        .order('created_at', { ascending: true });

      if (error || !data) {
        setBebidas([]);
        return;
      }

      const formateados = data
        .map((pedido) => {
          const detalle = (pedido.pedido_items || [])
            .map((pedidoItem) => ({
              nombre: pedidoItem.productos?.nombre || 'Producto',
              cantidad: pedidoItem.cantidad || 0,
              tipo: pedidoItem.productos?.tipo || 'bebida',
            }))
            .filter((item) => item.tipo === 'bebida' && item.cantidad > 0);

          if (!detalle.length) return null;

          return {
            id: pedido.id,
            mesa_numero: pedido.mesas?.numero || '1',
            bebidas_resumen: detalle.map((item) => `${item.cantidad}x ${item.nombre}`).join(', '),
            cliente: `${pedido.perfiles?.nombre || 'Mesa'} ${pedido.perfiles?.apellido || ''}`,
            foto_url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=150',
            tiempo_transcurrido: 'En marcha',
            detalle,
          };
        })
        .filter(Boolean);

      setBebidas(formateados);
    } catch (err) {
      console.error('Error al cargar comanda de bar:', err);
      setBebidas([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarBebidas();

    const channel = supabase
      .channel('bebidas-bar-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        () => {
          cargarBebidas(false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const bebidasFiltradas = useMemo(() => {
    return bebidas.filter((b) => {
      const termino = busqueda.toLowerCase().trim();
      return (
        !termino ||
        b.mesa_numero?.toString().includes(termino) ||
        b.bebidas_resumen?.toLowerCase().includes(termino) ||
        b.cliente?.toLowerCase().includes(termino)
      );
    });
  }, [bebidas, busqueda]);

  const handleMarcarListo = (bebida) => {
    showConfirm(
      'Bebidas Listas en Barra',
      `¿Confirmar que los tragos/cervezas de Mesa #${bebida.mesa_numero} están listos en la barra?`,
      {
        acceptText: '🍺 Notificar al Mozo',
        onAccept: async () => {
          await marcarPedidoListo({ pedidoId: bebida.id, mesaNumero: bebida.mesa_numero });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            '¡Barra Notificada!',
            `Se notificó al mozo para retirar las bebidas de la Mesa #${bebida.mesa_numero}.`
          );
          setBebidas((prev) => prev.filter((item) => item.id !== bebida.id));
        },
      }
    );
  };

  return {
    bebidasFiltradas,
    totalBebidas: bebidas.length,
    loading,
    busqueda,
    setBusqueda,
    handleMarcarListo,
    recargar: cargarBebidas,
    modalElement,
  };
}
