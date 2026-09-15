import { supabase } from '../../lib/supabase';
import { sendPushNotificationAsync } from '../notificaciones/pushService';
import { enviarNotificacion } from '../notificaciones/notificacionService';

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

const actualizarEstadoItemsSector = async ({ pedidoId, tipoSector, nuevoEstado }) => {
  const { data: items } = await supabase
    .from('pedido_items')
    .select('id, estado, productos:producto_id(tipo)')
    .eq('pedido_id', pedidoId);

  const sectorNormalizado = (tipoSector === 'bar' || tipoSector === 'bebida') ? 'bebida' : 'plato';

  const idsSector = (items || [])
    .filter(item => {
      const tipoProd = String(item.productos?.tipo || '').toLowerCase().trim();
      const prodNormalizado = (tipoProd === 'bar' || tipoProd === 'bebida') ? 'bebida' : 'plato';
      return prodNormalizado === sectorNormalizado;
    })
    .map(item => item.id);

  if (idsSector.length > 0) {
    await supabase
      .from('pedido_items')
      .update({ estado: nuevoEstado })
      .in('id', idsSector);
  }

  return idsSector;
};

export const marcarPedidoListo = async ({ pedidoId, mozoId, mesaNumero, tipoSector }) => {

  await actualizarEstadoItemsSector({ pedidoId, tipoSector, nuevoEstado: 'listo' });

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

export const tomarPedidoSector = async ({ pedidoId, tipoSector }) => {
  await actualizarEstadoItemsSector({ pedidoId, tipoSector, nuevoEstado: 'en_preparacion' });

  const { data: todosLosItems } = await supabase
    .from('pedido_items')
    .select('estado')
    .eq('pedido_id', pedidoId);

  if ((todosLosItems || []).every(item => item.estado === 'en_preparacion')) {
    await actualizarEstadoPedido({ pedidoId, estado: 'en_preparacion' });
  }

  return { success: true };
};

export const rechazarComandaSector = async ({ pedidoId, clienteId, mozoId, mesaNumero, motivo, tipoSector }) => {
  await actualizarEstadoPedido({ pedidoId, estado: 'cancelado' });
  await actualizarEstadoItemsSector({ pedidoId, tipoSector, nuevoEstado: 'rechazado' });

  const esBar = tipoSector === 'bar' || tipoSector === 'bebida';

  // Notificación al Cliente (BD In-App + Push)
  if (clienteId) {
    try {
      await enviarNotificacion({
        destinatarios: ['cliente'],
        titulo: '⚠️ Pedido Rechazado',
        mensaje: `Tu pedido de la Mesa #${mesaNumero || '?'} fue rechazado por ${esBar ? 'la Barra' : 'la Cocina'}. Motivo: ${motivo || 'Sin motivo especificado'}. Podés modificarlo en la app.`,
        data: { clienteId, pedidoId, mesaNumero, estado: 'cancelado', motivo, type: 'pedido_rechazado' }
      });
    } catch (error) {
      console.warn('Error enviando notificación al cliente:', error?.message || error);
    }
  }

  // Notificación al Mozo (BD In-App + Push)
  if (mozoId) {
    try {
      await enviarNotificacion({
        destinatarios: ['mozo'],
        titulo: `🚨 Comanda Rechazada en ${esBar ? 'Barra' : 'Cocina'}`,
        mensaje: `El sector ${esBar ? 'Barra' : 'Cocina'} rechazó la comanda de la Mesa #${mesaNumero || '?'}. Motivo: ${motivo || 'Sin motivo especificado'}.`,
        data: { pedidoId, mesaNumero, estado: 'cancelado', motivo, type: 'comanda_rechazada' }
      });
    } catch (error) {
      console.warn('Error enviando notificación al mozo:', error?.message || error);
    }
  }

  return { success: true };
};

