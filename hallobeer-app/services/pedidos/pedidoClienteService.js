import { supabase } from '../../lib/supabase';
import { sendPushNotificationAsync } from '../notificaciones/pushService';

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

    // 1. Verificar que la mesa existe y está ocupada
    const { data: mesa, error: mesaError } = await supabase
      .from('mesas')
      .select('id, numero, estado, cliente_asignado_id')
      .eq('id', mesaId)
      .single();

    if (mesaError) throw mesaError;

    if (mesa.estado !== 'ocupada') {
      throw new Error("La mesa no está ocupada. Por favor, solicite una mesa primero.");
    }

    // 2. Verificar que el cliente está asignado a esta mesa
    if (mesa.cliente_asignado_id !== userId) {
      throw new Error("No estás asignado a esta mesa. Por favor, escanea el QR de tu mesa.");
    }

    const productIds = [...new Set(cartItems.map(item => item.id).filter(Boolean))];
    const { data: productosCatalogo, error: productosError } = await supabase
      .from('productos')
      .select('id, nombre, tipo')
      .in('id', productIds);

    if (productosError) throw productosError;

    const productoPorId = new Map((productosCatalogo || []).map(producto => [producto.id, producto]));

    const itemsPorSector = {
      plato: [],
      bebida: [],
    };

    cartItems.forEach((item) => {
      const producto = productoPorId.get(item.id) ?? { tipo: item?.tipo ?? 'plato', nombre: item.nombre };
      const tipoActual = String(producto.tipo || 'plato').toLowerCase().trim() === 'bebida' ? 'bebida' : 'plato';
      if (tipoActual === 'bebida') {
        itemsPorSector.bebida.push(item);
      } else {
        itemsPorSector.plato.push(item);
      }
    });

    const platosResumen = itemsPorSector.plato
      .map(item => `${item.cantidad}x ${item.nombre}`)
      .join(', ');

    const bebidasResumen = itemsPorSector.bebida
      .map(item => `${item.cantidad}x ${item.nombre}`)
      .join(', ');

    // 3. Insertar el pedido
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

    // 4. Insertar los items del pedido
    await insertarPedidoItems(pedidoId, cartItems);

    // 5. Notificar al mozo para revisión y confirmación
    await sendPushNotificationAsync({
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
    .select('*, pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo))')
    .eq('cliente_registrado_id', userId)
    .eq('mesa_id', mesaActivaId)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    console.error('Error al obtener pedido actual del cliente:', error.message);
    return { success: false, pedido: null, error: error.message };
  }

  return { success: true, pedido: data?.[0] || null };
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

    // 1. Borrar los items anteriores
    const { error: deleteError } = await supabase
      .from('pedido_items')
      .delete()
      .eq('pedido_id', pedidoId);

    if (deleteError) throw deleteError;

    // 2. Insertar los nuevos items
    await insertarPedidoItems(pedidoId, cartItems);

    // 3. Actualizar estado del pedido a pendiente y el nuevo total
    const { error: pedidoError } = await supabase
      .from('pedidos')
      .update({
        estado: 'pendiente',
        total: total,
        tiempo_estimado_total: tiempoEstimado,
      })
      .eq('id', pedidoId);

    if (pedidoError) throw pedidoError;

    // 4. Notificar a los mozos que el pedido fue corregido
    await sendPushNotificationAsync({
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

export const obtenerHistorialPedidosDB = async ({ estado, clienteId } = {}) => {
  try {
    let query = supabase
      .from('pedidos')
      .select('*, pedido_items(*, productos(*))')
      .order('created_at', { ascending: false });

    if (clienteId) {
      query = query.eq('cliente_id', clienteId);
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
      .select('*, pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo))')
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
  const channel = supabase
    .channel(`pedido-tabs-${userId}`)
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
  const channel = supabase
    .channel(`pedido-estado-${pedidoId}`)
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

