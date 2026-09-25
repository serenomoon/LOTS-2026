import { supabase } from '../../lib/supabase';
import { enviarNotificacionPushAsync } from '../infra/pushService';
import { enviarNotificacion } from '../notificaciones/notificacionService';
import { actualizarEstadoPedido } from './pedidoCommandService';


/**
 * 🍽️ comandaSectorService.js — Gestión de comanda por sectores (Cocina, Bar y Mozo)
 */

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

  // Si el pedido incluye platos (o si no se detectó tipo explícito, notificar a cocina por defecto)
  if (tienePlatos || (!tienePlatos && !tieneBebidas)) {
    try {
      await enviarNotificacionPushAsync({
        targetRole: 'cocinero',
        title: '¡Nuevo Pedido!',
        body: `La Mesa #${mesaNumero} envió una comanda para preparar.`,
        data: { pedidoId, mesaNumero, sector: 'plato', type: 'nuevo_pedido' }
      });
    } catch (error) {
      console.warn('Push cocina no enviado:', error?.message || error);
    }
  }

  // Si el pedido incluye bebidas (o si no se detectó tipo explícito, notificar a barra por defecto)
  if (tieneBebidas || (!tienePlatos && !tieneBebidas)) {
    try {
      await enviarNotificacionPushAsync({
        targetRole: 'bartender',
        title: '¡Nuevo Pedido de Bebidas!',
        body: `La Mesa #${mesaNumero} pidió bebidas.`,
        data: { pedidoId, mesaNumero, sector: 'bebida', type: 'nuevo_pedido' }
      });
    } catch (error) {
      console.warn('Push bar no enviado:', error?.message || error);
    }
  }


  const { data: pedidoData } = await supabase.from('pedidos').select('cliente_registrado_id').eq('id', pedidoId).single();
  if (pedidoData?.cliente_registrado_id) {
    try {
      await enviarNotificacionPushAsync({
        targetUserIds: [pedidoData.cliente_registrado_id],
        title: 'Pedido Confirmado',
        body: 'El mozo confirmó tu pedido y ya fue enviado al sector correspondiente.',
        data: { pedidoId, mesaNumero, type: 'pedido_confirmado' }
      });
    } catch (error) {
      console.warn('Push cliente no enviado:', error);
    }
  }
  return { success: true };
};


export const rechazarPedido = async ({ pedidoId, clienteId, mesaNumero, motivo }) => {
  // 1. Cambiar el estado del pedido a 'rechazado'
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'rechazado' })
    .eq('id', pedidoId);

  if (error) {
    console.error('Error al rechazar pedido en Supabase:', error.message);
    return { success: false, error: error.message };
  }

  // ❌ NO BORRAR los items — tienen que quedar para que el cliente pueda modificarlos

  // 2. Notificar al cliente
  if (clienteId) {
    await enviarNotificacionPushAsync({
      targetUserIds: [clienteId],
      title: '⚠️ Pedido Rechazado',
      body: `Tu pedido de la Mesa #${mesaNumero || '?'} fue rechazado. Motivo: ${motivo || 'Sin especificar'}. Podés modificarlo en la app.`,
      data: {
        type: 'pedido_rechazado',
        pedidoId,
        clienteId,
        mesaNumero,
        motivo,
      }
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

  const { data: pedidoData } = await supabase.from('pedidos').select('cliente_registrado_id').eq('id', pedidoId).single();
  if (pedidoData?.cliente_registrado_id) {
    try {
      await enviarNotificacionPushAsync({
        targetUserIds: [pedidoData.cliente_registrado_id],
        title: '🍽️ ¡Pedido Entregado!',
        body: `Tu pedido ya está en la mesa. Por favor, confirmá la recepción en la app.`,
        data: { pedidoId, estado: 'entregado' }
      });
    } catch (error) {
      console.warn('Push entrega no enviada:', error);
    }
  }

  return { success: true };
};

const actualizarEstadoItemsSector = async ({ pedidoId, tipoSector, nuevoEstado }) => {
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
        await enviarNotificacionPushAsync({
          targetUserIds: [mozoId],
          title: '¡Pedido Listo!',
          body: `El pedido de la Mesa #${mesaNumero} está listo para servir.`,
          data: { pedidoId, mesaNumero, type: 'pedido_listo' }
        });
      } catch (error) {
        console.warn('Push mozo listo no enviado:', error?.message || error);
      }
    } else {
      try {
        await enviarNotificacionPushAsync({
          targetRole: 'mozo',
          title: '¡Pedido Listo!',
          body: `Un pedido de la Mesa #${mesaNumero} está listo para entregar.`,
          data: { pedidoId, mesaNumero, type: 'pedido_listo' }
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

  const esBar = tipoSector === 'bebida';
  const sectorNombre = esBar ? 'Barra' : 'Cocina';
  const icono = esBar ? '🍺' : '👨‍🍳';

  const { data: pedidoData } = await supabase.from('pedidos').select('cliente_registrado_id').eq('id', pedidoId).single();
  if (pedidoData?.cliente_registrado_id) {
    try {
      await enviarNotificacionPushAsync({
        targetUserIds: [pedidoData.cliente_registrado_id],
        title: `${icono} ¡En Preparación en ${sectorNombre}!`,
        body: `¡El pedido fue confirmado en ${sectorNombre}, ya se está preparando!`,
        data: { pedidoId, sector: tipoSector, type: 'en_preparacion' }
      });
    } catch (error) {
      console.warn('Push cliente no enviado:', error);
    }
  }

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
  const esBar = tipoSector === 'bebida';  // 👈 AGREGAR

  await actualizarEstadoPedido({ pedidoId, estado: 'rechazado' });
  await actualizarEstadoItemsSector({ pedidoId, tipoSector, nuevoEstado: 'rechazado' });  // 👈 AGREGAR

  // Notificar al cliente
  if (clienteId) {
    try {
      await enviarNotificacion({
        destinatarios: ['cliente'],
        titulo: 'Pedido Rechazado',
        mensaje: `Tu pedido de la Mesa #${mesaNumero || '?'} fue rechazado por ${esBar ? 'la Barra' : 'la Cocina'}. Motivo: ${motivo || 'Sin motivo especificado'}. Podés modificarlo en la app.`,
        data: {
          clienteId,
          pedidoId,
          mesaNumero,
          estado: 'rechazado',
          motivo,
          type: 'pedido_rechazado'
        }
      });
    } catch (error) {
      console.warn('Error enviando notificación al cliente:', error?.message || error);
    }
  }

  // ✅ Notificar a TODOS los mozos (no solo a mozoId)
  try {
    await enviarNotificacion({
      destinatarios: ['mozo'],
      titulo: `Comanda Rechazada en ${esBar ? 'Barra' : 'Cocina'}`,
      mensaje: `El sector ${esBar ? 'Barra' : 'Cocina'} rechazó la comanda de la Mesa #${mesaNumero || '?'}. Motivo: ${motivo || 'Sin motivo especificado'}.`,
      data: { pedidoId, mesaNumero, estado: 'rechazado', motivo, type: 'comanda_rechazada' }
    });
  } catch (error) {
    console.warn('Error enviando notificación al mozo:', error?.message || error);
  }

  return { success: true };
};
