import { supabase } from '../../lib/supabase';
import { sendPushNotificationAsync } from '../notificaciones/pushService';

export const actualizarEstadoPedido = async ({ pedidoId, estado }) => {
  if (!pedidoId || !estado) {
    return { success: false, error: 'Falta pedidoId o estado.' };
  }

  const { error } = await supabase
    .from('pedidos')
    .update({ estado })
    .eq('id', pedidoId);

  if (error) {
    console.error('Error al actualizar estado del pedido:', error.message);
    return { success: false, error: error.message };
  }

  return { success: true };
};

export const marcarPedidoListo = async ({ pedidoId, mozoId, mesaNumero, tipoSector }) => {
  const { data: items } = await supabase
    .from('pedido_items')
    .select('id, estado, productos:producto_id(tipo)')
    .eq('pedido_id', pedidoId);

  const idsSector = (items || [])
    .filter(item => String(item.productos?.tipo || '').toLowerCase().trim() === tipoSector)
    .map(item => item.id);

  if (idsSector.length > 0) {
    await supabase
      .from('pedido_items')
      .update({ estado: 'listo' })
      .in('id', idsSector);
  }

  const { data: todosLosItems } = await supabase
    .from('pedido_items')
    .select('estado')
    .eq('pedido_id', pedidoId);

  const todosListos = (todosLosItems || []).every(item => item.estado === 'listo');

  if (todosListos) {
    const { error } = await supabase
      .from('pedidos')
      .update({ estado: 'listo' })
      .eq('id', pedidoId);

    if (error) {
      console.error('Error al marcar pedido listo en Supabase:', error.message);
      return { success: false, error: error.message };
    }

    if (mozoId) {
      try {
        await sendPushNotificationAsync({
          targetUserIds: [mozoId],
          title: '🛎️ ¡Pedido Listo!',
          body: `El pedido de la Mesa #${mesaNumero} está listo para servir.`,
          data: { pedidoId, mesaNumero }
        });
      } catch (error) {
        console.warn('Push mozo listo no enviado:', error?.message || error);
      }
    } else {
      try {
        await sendPushNotificationAsync({
          targetRole: 'mozo',
          title: '🛎️ ¡Pedido Listo!',
          body: `Un pedido de la Mesa #${mesaNumero} está listo para entregar.`,
          data: { pedidoId, mesaNumero }
        });
      } catch (error) {
        console.warn('Push mozo listo no enviado:', error?.message || error);
      }
    }
  }

  return { success: true };
};
