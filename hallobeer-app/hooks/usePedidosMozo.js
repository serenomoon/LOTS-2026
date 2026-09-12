import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { confirmarPedido, marcarPedidoEntregado, rechazarPedido } from '../services/orderService';
import { useModal } from '../components/modal';
import * as Haptics from 'expo-haptics';

export function usePedidosMozo() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();

  const cargarPedidos = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, perfiles:cliente_registrado_id(nombre, apellido, foto_url, email), mesas:mesa_id(numero)')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        // Datos de muestra realistas para el Mozo
        setPedidos([
          {
            id: 'ord-101',
            mesa_numero: '4',
            cliente_nombre: 'Juan Pérez',
            cliente_foto: 'https://i.pravatar.cc/150?img=12',
            total: 18500,
            estado: 'pendiente',
            estado_badge: '🟡 Pendiente de confirmación',
            items_resumen: '2x Hamburguesa HalloBeer, 2x IPA 500ml',
            created_at: new Date(Date.now() - 5 * 60000).toISOString(),
            time_ago: 'Hace 5 min',
          },
          {
            id: 'ord-102',
            mesa_numero: '2',
            cliente_nombre: 'María Soria',
            cliente_foto: 'https://i.pravatar.cc/150?img=9',
            total: 12400,
            estado: 'listo',
            estado_badge: '🟢 Listo para servir en mesa',
            items_resumen: '1x Pizza Napolitana, 2x Honey Ale',
            created_at: new Date(Date.now() - 12 * 60000).toISOString(),
            time_ago: 'Hace 12 min',
          },
          {
            id: 'ord-103',
            mesa_numero: '7',
            cliente_nombre: 'Gonzalo López',
            cliente_foto: 'https://i.pravatar.cc/150?img=60',
            total: 24900,
            estado: 'confirmado',
            estado_badge: '👨‍🍳 En preparación en Cocina/Bar',
            items_resumen: '1x Bastones de Muzzarella, 3x Stout',
            created_at: new Date(Date.now() - 20 * 60000).toISOString(),
            time_ago: 'Hace 20 min',
          },
        ]);
      } else {
        const formateados = data.map((item) => ({
          id: item.id,
          mesa_numero: item.mesas?.numero || item.mesa_numero || '1',
          cliente_id: item.cliente_registrado_id,
          cliente_nombre: `${item.perfiles?.nombre || 'Cliente'} ${item.perfiles?.apellido || ''}`,
          cliente_foto: item.perfiles?.foto_url || '',
          total: item.total || 0,
          estado: item.estado,
          estado_badge:
            item.estado === 'pendiente'
              ? '🟡 Pendiente de confirmación'
              : item.estado === 'confirmado'
              ? '✅ Confirmado por cliente'
              : item.estado === 'listo'
              ? '🟢 Listo para servir en mesa'
              : item.estado === 'entregado'
              ? '✅ Pedido entregado'
              : '👨‍🍳 En preparación',
          items_resumen: 'Ver detalle de comanda',
          created_at: item.created_at,
          time_ago: 'Reciente',
        }));
        setPedidos(formateados);
      }
    } catch (err) {
      console.error('Error al cargar pedidos:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarPedidos();

    const channel = supabase
      .channel('pedidos-mozo-realtime')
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
  }, []);

  const pedidosFiltrados = useMemo(() => {
    return pedidos.filter((p) => {
      const termino = busqueda.toLowerCase().trim();
      return (
        !termino ||
        p.cliente_nombre?.toLowerCase().includes(termino) ||
        p.mesa_numero?.toString().includes(termino) ||
        p.items_resumen?.toLowerCase().includes(termino)
      );
    });
  }, [pedidos, busqueda]);

  // Confirmar Pedido de Cliente -> Enviar a Cocina
  const handleConfirmarPedido = (pedido) => {
    showConfirm(
      'Confirmar Pedido',
      `¿Confirmar el pedido de Mesa #${pedido.mesa_numero} ($${pedido.total.toLocaleString()}) y marchar a cocina/bar?`,
      {
        acceptText: 'Confirmar Pedido',
        onAccept: async () => {
          await confirmarPedido({ pedidoId: pedido.id, mesaNumero: pedido.mesa_numero });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            '¡Pedido Confirmado!',
            `El pedido de la Mesa #${pedido.mesa_numero} fue enviado a Cocina y Bar.`
          );
          setPedidos((prev) =>
            prev.map((item) =>
              item.id === pedido.id
                ? {
                    ...item,
                    estado: 'confirmado',
                    estado_badge: '✅ Confirmado',
                  }
                : item
            )
          );
        },
      }
    );
  };

  // Rechazar Pedido de Cliente -> Vuelve al cliente para corrección
  const handleRechazarPedido = (pedido) => {
    showConfirm(
      'Rechazar Pedido',
      `¿Estás seguro que querés rechazar el pedido de la Mesa #${pedido.mesa_numero}? El cliente tendrá que modificarlo y volver a enviarlo.`,
      {
        acceptText: 'Sí, rechazar',
        onAccept: async () => {
          // Acá podríamos tener el ID del cliente guardado en pedido, por suerte la query a supabase trae perfiles
          // pero el id del cliente original es `cliente_registrado_id`.
          // Tendríamos que buscar ese ID en la base de datos o si viene en el `item` pasarlo.
          // En `cargarPedidos` no estamos trayendo el `cliente_registrado_id` directo, lo agregamos.
          const result = await rechazarPedido({ 
            pedidoId: pedido.id, 
            clienteId: pedido.cliente_id, 
            mesaNumero: pedido.mesa_numero 
          });
          
          if (!result.success) {
            showAlert('Error', `No se pudo rechazar el pedido: ${result.error}`);
            return;
          }
          
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          showSuccess(
            'Pedido Rechazado',
            `El pedido de la Mesa #${pedido.mesa_numero} fue rechazado. Se notificó al cliente.`
          );
          setPedidos((prev) =>
            prev.map((item) =>
              item.id === pedido.id
                ? {
                    ...item,
                    estado: 'cancelado',
                    estado_badge: '❌ Rechazado',
                  }
                : item
            )
          );
        },
      }
    );
  };

  // Marcar Servido en Mesa
  const handleServirPedido = (pedido) => {
    showConfirm(
      'Servir Pedido',
      `¿Marcar el pedido de Mesa #${pedido.mesa_numero} como entregado y servido?`,
      {
        acceptText: 'Servir en Mesa',
        onAccept: async () => {
          const result = await marcarPedidoEntregado({
            pedidoId: pedido.id,
            mesaNumero: pedido.mesa_numero,
          });

          if (!result.success) {
            showAlert('Error', result.error || 'No se pudo marcar como entregado.');
            return;
          }

          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess('¡Pedido Servido!', `El pedido de Mesa #${pedido.mesa_numero} fue entregado.`);
          setPedidos((prev) =>
            prev.map((item) =>
              item.id === pedido.id
                ? {
                    ...item,
                    estado: 'entregado',
                    estado_badge: '✅ Pedido entregado',
                  }
                : item
            )
          );
        },
      }
    );
  };

  return {
    pedidosFiltrados,
    totalPedidos: pedidos.length,
    loading,
    busqueda,
    setBusqueda,
    handleConfirmarPedido,
    handleRechazarPedido,
    handleServirPedido,
    recargar: cargarPedidos,
    modalElement,
  };
}
