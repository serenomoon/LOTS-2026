import { supabase } from '../../lib/supabase';
import { sendPushNotificationAsync } from '../notificaciones/pushService';

export const confirmarPedido = async ({ pedidoId, mesaNumero }) => {
  const { data: itemsPedido, error: itemsError } = await supabase
    .from('pedido_items')
    .select('cantidad, productos:producto_id(id, tipo, nombre)')
    .eq('pedido_id', pedidoId);

  if (itemsError) {
    console.error('Error al leer productos del pedido:', itemsError.message);
    return { success: false, error: itemsError.message };
  }

  const tienePlatos = (itemsPedido || []).some(item => String(item.productos?.tipo || '').toLowerCase().trim() === 'plato');
  const tieneBebidas = (itemsPedido || []).some(item => String(item.productos?.tipo || '').toLowerCase().trim() === 'bebida');

  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'confirmado' })
    .eq('id', pedidoId);

  if (error) {
    console.error('Error al confirmar pedido en Supabase:', error.message);
    return { success: false, error: error.message };
  }

  if (tienePlatos) {
    try {
      await sendPushNotificationAsync({
        targetRole: 'cocinero',
        title: '🍳 ¡Nuevo Pedido!',
        body: `La Mesa #${mesaNumero} envió una comanda para preparar.`,
        data: { pedidoId, mesaNumero, sector: 'plato' }
      });
    } catch (error) {
      console.warn('Push cocina no enviado:', error?.message || error);
    }
  }

  if (tieneBebidas) {
    try {
      await sendPushNotificationAsync({
        targetRole: 'bartender',
        title: '🍺 ¡Nuevo Pedido de Bebidas!',
        body: `La Mesa #${mesaNumero} pidió bebidas.`,
        data: { pedidoId, mesaNumero, sector: 'bebida' }
      });
    } catch (error) {
      console.warn('Push bar no enviado:', error?.message || error);
    }
  }

  return { success: true };
};

export const rechazarPedido = async ({ pedidoId, clienteId, mesaNumero }) => {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'cancelado' })
    .eq('id', pedidoId);

  if (error) {
    console.error('Error al rechazar pedido en Supabase:', error.message);
    return { success: false, error: error.message };
  }

  if (clienteId) {
    await sendPushNotificationAsync({
      targetUserIds: [clienteId],
      title: '⚠️ Pedido Rechazado',
      body: `Tu pedido de la Mesa #${mesaNumero || '?'} fue rechazado por el mozo. Por favor, modifícalo y volvé a enviarlo.`,
      data: { pedidoId, mesaNumero }
    });
  }

  return { success: true };
};

export const marcarPedidoEntregado = async ({ pedidoId, mesaNumero, mozoId }) => {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'entregado' })
    .eq('id', pedidoId);

  if (error) {
    console.error('Error al marcar pedido entregado en Supabase:', error.message);
    return { success: false, error: error.message };
  }

  if (mozoId) {
    try {
      await sendPushNotificationAsync({
        targetUserIds: [mozoId],
        title: '✅ Pedido entregado',
        body: `La Mesa #${mesaNumero} confirmó la entrega del pedido.`,
        data: { pedidoId, mesaNumero, estado: 'entregado' }
      });
    } catch (error) {
      console.warn('Push entrega no enviada:', error?.message || error);
    }
  }

  return { success: true };
};
