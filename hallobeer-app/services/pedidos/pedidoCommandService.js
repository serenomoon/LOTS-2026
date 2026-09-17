import { supabase } from '../../lib/supabase';
import { enviarNotificacionPushAsync } from '../infra/pushService';

/**
 * ⚡ pedidoCommandService.js — Creación, modificación y actualización del ciclo de vida de Pedidos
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
  // 1. Buscamos el número de mesa para avisarle al mozo
  const { data: pedido } = await supabase
    .from('pedidos')
    .select('mesas(numero)')
    .eq('id', pedidoId)
    .single();

  const mesaNumero = pedido?.mesas?.numero || '?';

  // 2. Actualizamos el estado
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'confirmado' })
    .eq('id', pedidoId);

  if (error) return { success: false, error: error.message };

  // 3. Notificamos a los mozos
  try {
    await enviarNotificacionPushAsync({
      targetRole: 'mozo',
      title: '✅ Recepción Confirmada',
      body: `El cliente de la Mesa #${mesaNumero} confirmó que recibió su pedido correctamente.`,
      data: { pedidoId, mesaNumero }
    });
  } catch (err) {
    console.warn("No se pudo notificar al mozo:", err);
  }

  return { success: true };
};

export const rechazarRecepcionPedido = async ({ pedidoId }) => {
  const { data: pedido } = await supabase
    .from('pedidos')
    .select('mesas(numero)')
    .eq('id', pedidoId)
    .single();

  const mesaNumero = pedido?.mesas?.numero || '?';

  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'cancelado' })
    .eq('id', pedidoId);

  if (error) return { success: false, error: error.message };

  try {
    await enviarNotificacionPushAsync({
      targetRole: 'mozo',
      title: '❌ Recepción Rechazada',
      body: `El cliente de la Mesa #${mesaNumero} indicó que NO recibió su pedido. Por favor, acercate a la mesa.`,
      data: { pedidoId, mesaNumero }
    });
  } catch (err) {
    console.warn("No se pudo notificar al mozo:", err);
  }

  return { success: true };
};

// FUNCIONES VIEJAS (Las dejo por las dudas)

// export const confirmarRecepcionPedido = async ({ pedidoId }) => {
//   const { error } = await supabase
//     .from('pedidos')
//     .update({ estado: 'confirmado' })
//     .eq('id', pedidoId);

//   if (error) return { success: false, error: error.message };
//   return { success: true };
// };

// export const rechazarRecepcionPedido = async ({ pedidoId }) => {
//   const { error } = await supabase
//     .from('pedidos')
//     .update({ estado: 'cancelado' })
//     .eq('id', pedidoId);

//   if (error) return { success: false, error: error.message };
//   return { success: true };
// };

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
