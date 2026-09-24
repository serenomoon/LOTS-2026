import { supabase } from '../../lib/supabase';

/**
 * 🔍 pedidoQueryService.js — Consultas y listeners realtime de Pedidos
 */

export const obtenerPedidoActualCliente = async ({ userId, mesaId }) => {
  if (!userId) {
    return { success: false, pedido: null, error: 'Falta userId.' };
  }

  let mesaActivaId = mesaId || null;

  if (!mesaActivaId) {
    const { data: mesaAsignada, error: mesaError } = await supabase
      .from('mesas')
      .select('id')
      .eq('cliente_asignado_id', userId)
      .eq('estado', 'ocupada')
      .order('hora_asignacion', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!mesaError && mesaAsignada?.id) {
      mesaActivaId = mesaAsignada.id;
    }
  }

  if (!mesaActivaId) {
    return { success: true, pedido: null };
  }

  const { data, error } = await supabase
    .from('pedidos')
    .select('*, pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo, precio, tiempo_estimado))')
    .eq('cliente_registrado_id', userId)
    .eq('mesa_id', mesaActivaId)
    .not('estado', 'in', '("pagado")') //
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    console.error('Error al obtener pedido actual del cliente:', error.message);
    return { success: false, pedido: null, error: error.message };
  }

  return { success: true, pedido: data?.[0] || null };
};

export const obtenerHistorialPedidosDB = async ({ estado, clienteId } = {}) => {
  try {
    let query = supabase
      .from('pedidos')
      .select('*, pedido_items(*, productos(*))')
      .order('created_at', { ascending: false });

    if (clienteId) {
      query = query.eq('cliente_registrado_id', clienteId);
    }

    if (estado && estado !== 'todos') {
      query = query.eq('estado', estado);
    }

    const { data, error } = await query;
    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('Error obteniendo historial de pedidos:', error);
    return { ok: false, error: error.message, data: [] };
  }
};

export const obtenerPedidoPorIdDB = async (pedidoId) => {
  try {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*, pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo, precio, tiempo_estimado))')
      .eq('id', pedidoId)
      .maybeSingle();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error obteniendo pedido por id:', error);
    return { ok: false, error: error.message, data: null };
  }
};

export const obtenerItemsPedidoDB = async (pedidoId) => {
  try {
    const { data, error } = await supabase
      .from('pedido_items')
      .select('cantidad, productos:producto_id(id, nombre, precio)')
      .eq('pedido_id', pedidoId);

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('Error obteniendo items del pedido:', error);
    return { ok: false, error: error.message, data: [] };
  }
};

export const suscribirCambiosPedidosClienteDB = (userId, callback) => {
  const channelId = `pedido-tabs-${userId}-${Math.random().toString(36).substring(2, 7)}`;
  const channel = supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'pedidos',
      },
      (payload) => {
        const pedidoModificado = payload.new || payload.old;
        if (!pedidoModificado) return;
        if (pedidoModificado.cliente_registrado_id !== userId) return;
        if (callback) callback(pedidoModificado);
      }
    )
    .subscribe((status) => {
      console.log('📡 Realtime pedido tabs:', status);
    });

  return channel;
};

export const suscribirEstadoPedidoDB = (pedidoId, onUpdate) => {
  const channelId = `pedido-estado-${pedidoId}-${Math.random().toString(36).substring(2, 7)}`;
  const channel = supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'pedidos',
        filter: `id=eq.${pedidoId}`,
      },
      (payload) => {
        if (onUpdate) onUpdate(payload.new);
      }
    )
    .subscribe();

  return channel;
};

