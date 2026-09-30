import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { marcarPedidoListo, rechazarPedido, actualizarEstadoPedido, tomarPedidoSector, rechazarComandaSector } from '@/services';
import { useModal } from '@/components/modals/modal';
import { CustomButton } from '@/components/ui/CustomButton';
import * as Haptics from 'expo-haptics';
import { View, Text } from 'react-native';
import { formatearHoraArgentina } from '@/utils';


/**
 * Hook genérico para la gestión de comandas por sector (Barra / Cocina).
 * @param {'bebida' | 'plato'} tipoSector - Tipo de producto filtrado por el sector.
 */
export function usePedidosSector(tipoSector = 'bebida') {
  const isBar = tipoSector === 'bebida';
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const { showSuccess, showConfirm, showCustom, modalElement } = useModal();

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
          const rawItems = pedido.pedido_items || [];
          const detalle = rawItems
            .map((pedidoItem) => ({
              nombre: pedidoItem.productos?.nombre || 'Producto',
              cantidad: pedidoItem.cantidad || 0,
              tipo: pedidoItem.productos?.tipo || tipoSector,
              estado: pedidoItem.estado || 'pendiente',
            }))
            .filter((item) => item.tipo === tipoSector && item.cantidad > 0 && item.estado !== 'listo');

          if (!detalle.length) return null;

          const otroTipo = isBar ? 'plato' : 'bebida';
          const itemsOtro = rawItems.filter(i => (i.productos?.tipo || otroTipo) === otroTipo && (i.cantidad || 0) > 0);
          const esMixto = itemsOtro.length > 0;
          let estadoOtroSector = null; // null si no tiene items del otro sector

          if (esMixto) {
            const todosListoOtro = itemsOtro.every(i => i.estado === 'listo');
            const todosEnPrepOtro = itemsOtro.every(i => i.estado === 'en_preparacion' || i.estado === 'listo');
            if (todosListoOtro) {
              estadoOtroSector = 'listo';
            } else if (todosEnPrepOtro) {
              estadoOtroSector = 'en_preparacion';
            } else {
              estadoOtroSector = 'pendiente';
            }
          }

          const resumenText = detalle.map((item) => `${item.cantidad}x ${item.nombre}`).join(', ');
          const estadoMiSector = detalle.every(item => item.estado === 'en_preparacion') ? 'en_preparacion' : 'pendiente';

          return {
            id: pedido.id,
            estado: pedido.estado,
            estadoMiSector,
            estadoOtroSector,
            esMixto,
            mesa_numero: pedido.mesas?.numero || '1',
            bebidas_resumen: resumenText,
            platos_resumen: resumenText,
            cliente: `${pedido.perfiles?.nombre || 'Mesa'} ${pedido.perfiles?.apellido || ''}`,
            foto_url: isBar
              ? 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=150'
              : 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150',
            tiempo_transcurrido: formatearHoraArgentina(pedido.created_at),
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
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedido_items' },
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
          await tomarPedidoSector({ pedidoId: pedido.id, tipoSector });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            isBar ? '¡Barra en marcha!' : '¡Comanda en marcha!',
            isBar ? 'Comenzó la preparación de bebidas.' : 'Comenzó la preparación en cocina.'
          );
          setPedidos((prev) =>
            prev.map((item) => {
              if (item.id === pedido.id) {
                const detalleActualizado = (item.detalle || []).map((d) => ({
                  ...d,
                  estado: 'en_preparacion',
                }));
                return {
                  ...item,
                  estadoMiSector: 'en_preparacion',
                  detalle: detalleActualizado,
                };
              }
              return item;
            })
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

    const motivos = [
      '📦 Falta de insumos / Sin stock',
      '⏳ Demora excesiva en sector',
      '🚫 Producto no disponible'
    ];

    showCustom({
      title: isBar ? 'Rechazar Bebidas' : 'Rechazar Plato',
      icon: '🚨',
      showCancelButton: true,
      cancelText: 'Volver',
      children: (
        <View className="gap-2 w-full mt-2">
          <Text className="text-bone-200 text-xs text-center mb-1 font-body">
            Selecciona el motivo del rechazo:
          </Text>
          {motivos.map((motivoItem) => (
            <CustomButton
              key={motivoItem}
              textContent={motivoItem}
              variant="outline"
              size="sm"
              onPress={async () => {
                await rechazarComandaSector({
                  pedidoId: pedido.id,
                  clienteId: pedido.cliente_id,
                  mozoId: pedido.mozo_id,
                  mesaNumero: pedido.mesa_numero,
                  motivo: motivoItem,
                  tipoSector
                });
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                showSuccess('Comanda Rechazada', `Motivo: ${motivoItem}`);
                setPedidos((prev) => prev.filter((item) => item.id !== pedido.id));
              }}
            />
          ))}
        </View>
      )
    });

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
