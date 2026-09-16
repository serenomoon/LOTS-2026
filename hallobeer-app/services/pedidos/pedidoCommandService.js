import { supabase } from '../../lib/supabase';
import { enviarNotificacionPushAsync } from '../infra/pushService';
import { enviarNotificacion } from '../notificaciones/notificacionService';

/**
 * ⚡ pedidoCommandService.js — Acciones, mutaciones y transiciones de estado de Pedidos
 */

export const insertarPedidoItems = async (pedidoId, cartItems) => {
  const itemsToInsert = cartItems.map(item => ({
    pedido_id: pedidoId,
    producto_id: item.id,
    cantidad: item.cantidad,
    estado: 'pendiente'
  }));

  const { error } = await supabase
    .from('pedido_items')
    .insert(itemsToInsert);

  if (error) throw error;
};

export const crearPedido = async ({
  userId,
  mesaId,
  mesaNumero,
  cartItems,
  total,
  tiempoEstimado
}) => {
  try {
    if (!mesaId) {
      throw new Error("Debe escanear el QR de su mesa para poder hacer un pedido.");
    }

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      throw new Error("Tu carrito está vacío. Agrega productos antes de confirmar.");
    }

    const { data: mesa, error: mesaError } = await supabase
      .from('mesas')
      .select('id, numero, estado, cliente_asignado_id')
      .eq('id', mesaId)
      .single();

    if (mesaError) throw mesaError;

    if (mesa.estado !== 'ocupada') {
      throw new Error("La mesa no está ocupada. Por favor, solicite una mesa primero.");
    }

    if (mesa.cliente_asignado_id !== userId) {
      throw new Error("No estás asignado a esta mesa. Por favor, escanea el QR de tu mesa.");
    }

    const productIds = [...new Set(cartItems.map(item => item.id).filter(Boolean))];
    const { data: productosCatalogo, error: productosError } = await supabase
      .from('productos')
      .select('id, nombre, tipo')
      .in('id', productIds);

    if (productosError) throw productosError;

    const { data: pedidoData, error: pedidoError } = await supabase
      .from('pedidos')
      .insert({
        cliente_registrado_id: userId,
        mesa_id: mesaId,
        estado: 'pendiente',
        total: total,
        tiempo_estimado_total: tiempoEstimado,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (pedidoError) throw pedidoError;

    const pedidoId = pedidoData.id;
    await insertarPedidoItems(pedidoId, cartItems);

    await enviarNotificacionPushAsync({
      targetRole: 'mozo',
      title: '🛎️ Nuevo Pedido por Confirmar',
      body: `La Mesa #${mesaNumero || mesa.numero} realizó un nuevo pedido.`,
      data: { pedidoId, mesaNumero: mesaNumero || mesa.numero }
    });

    return { success: true, pedidoId };
  } catch (error) {
    console.error('Error al crear pedido:', error.message);
    return { success: false, error: error.message };
  }
};

export const reenviarPedidoModificado = async ({
  pedidoId,
  mesaNumero,
  cartItems,
  total,
  tiempoEstimado
}) => {
  try {
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      throw new Error("Tu carrito está vacío. Agrega productos antes de confirmar.");
    }

    const { error: deleteError } = await supabase
      .from('pedido_items')
      .delete()
      .eq('pedido_id', pedidoId);

    if (deleteError) throw deleteError;

    await insertarPedidoItems(pedidoId, cartItems);

    const { error: pedidoError } = await supabase
      .from('pedidos')
      .update({
        estado: 'pendiente',
        total: total,
        tiempo_estimado_total: tiempoEstimado,
      })
      .eq('id', pedidoId);

    if (pedidoError) throw pedidoError;

    await enviarNotificacionPushAsync({
      targetRole: 'mozo',
      title: '📝 Pedido Corregido',
      body: `La Mesa #${mesaNumero || '?'} reenvió su pedido modificado.`,
      data: { pedidoId, mesaNumero }
    });

    return { success: true };
  } catch (error) {
    console.error('Error al reenviar pedido modificado:', error.message);
    return { success: false, error: error.message };
  }
};

export const confirmarRecepcionPedido = async ({ pedidoId }) => {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'confirmado' })
    .eq('id', pedidoId);

  if (error) return { success: false, error: error.message };
  return { success: true };
};

export const rechazarRecepcionPedido = async ({ pedidoId }) => {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'cancelado' })
    .eq('id', pedidoId);

  if (error) return { success: false, error: error.message };
  return { success: true };
};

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
      await enviarNotificacionPushAsync({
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
      await enviarNotificacionPushAsync({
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
    await enviarNotificacionPushAsync({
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
      await enviarNotificacionPushAsync({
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
          title: '🛎️ ¡Pedido Listo!',
          body: `El pedido de la Mesa #${mesaNumero} está listo para servir.`,
          data: { pedidoId, mesaNumero }
        });
      } catch (error) {
        console.warn('Push mozo listo no enviado:', error?.message || error);
      }
    } else {
      try {
        await enviarNotificacionPushAsync({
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

  const esBar = tipoSector === 'bebida';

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

export const registrarResultadoJuego = async ({ pedidoId, juego, gano, porcentaje }) => {
  try {
    if (!pedidoId) {
      return { ok: false, error: 'Falta ID de pedido.' };
    }

    const ahora = new Date().toISOString();
    const descuentoOtorgado = gano ? (porcentaje || 0) : 0;

    const { data, error } = await supabase
      .from('pedidos')
      .update({
        descuento_jugado_at: ahora,
        descuento_ganado: !!gano,
        descuento_porcentaje: descuentoOtorgado,
        descuento_juego: juego || null,
      })
      .eq('id', pedidoId)
      .select()
      .single();

    if (error) {
      console.error('Error al registrar resultado del juego en Supabase:', error.message);
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      descuento_porcentaje: data?.descuento_porcentaje ?? descuentoOtorgado,
      descuento_juego: data?.descuento_juego ?? juego,
      gano: data?.descuento_ganado ?? gano,
      descuento_jugado_at: data?.descuento_jugado_at ?? ahora,
    };
  } catch (err) {
    console.error('Error en registrarResultadoJuego:', err.message);
    return { ok: false, error: err.message };
  }
};

