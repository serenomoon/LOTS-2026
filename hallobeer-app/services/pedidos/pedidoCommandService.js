import { supabase } from '../../lib/supabase';
import { enviarNotificacionPushAsync } from '../infra/pushService';

/**
 * ⚡ pedidoCommandService.js — Creación, modificación y actualización del ciclo de vida de Pedidos
 */

export const insertarPedidoItems = async (pedidoId, cartItems) => {
  console.log('📦 insertarPedidoItems - pedidoId:', pedidoId);
  console.log('📦 insertarPedidoItems - items a insertar:', cartItems.length);
  console.log('📦 Detalle:', cartItems.map(i => `${i.nombre} x${i.cantidad}`));

  const itemsToInsert = cartItems.map(item => ({
    pedido_id: pedidoId,
    producto_id: item.id,
    cantidad: item.cantidad,
    estado: 'pendiente'
  }));

  const { error, data } = await supabase
    .from('pedido_items')
    .insert(itemsToInsert)
    .select();

  console.log('📦 Resultado insert:', data?.length, 'items. Error:', error);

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
  console.log('🚀🚀🚀 crearPedido LLAMADO');
  console.log('🚀 userId:', userId);
  console.log('🚀 mesaId:', mesaId);
  console.log('🚀 cartItems:', cartItems.length);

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

    // Verificar si ya existe un pedido en estado 'pendiente' para esta mesa
    const { data: pedidoPendiente, error: pendienteError } = await supabase
      .from('pedidos')
      .select('id, estado')
      .eq('mesa_id', mesaId)
      .eq('estado', 'pendiente')
      .limit(1);

    if (pendienteError) throw pendienteError;

    if (pedidoPendiente && pedidoPendiente.length > 0) {
      throw new Error("Ya tenés un pedido pendiente de confirmación. Por favor esperá a que sea aceptado antes de realizar otro.");
    }

    const productIds = [...new Set(cartItems.map(item => item.id).filter(Boolean))];
    const { data: productosCatalogo, error: productosError } = await supabase
      .from('productos')
      .select('id, nombre, tipo')
      .in('id', productIds);

    if (productosError) throw productosError;

    console.log('🚀 Insertando pedido en tabla pedidos...');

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
    console.log('🚀✅ Pedido creado con ID:', pedidoId);

    await insertarPedidoItems(pedidoId, cartItems);

    console.log('🚀✅ Items insertados');

    await enviarNotificacionPushAsync({
      targetRole: 'mozo',
      title: '🛎️ Nuevo Pedido por Confirmar',
      body: `La Mesa #${mesaNumero || mesa.numero} realizó un nuevo pedido.`,
      data: { pedidoId, mesaNumero: mesaNumero || mesa.numero }
    });

    console.log('🚀✅ Notificación enviada. FIN crearPedido');

    return { success: true, pedidoId };
  } catch (error) {
    console.error('🚀❌ Error al crear pedido:', error.message);
    return { success: false, error: error.message };
  }
};

export const reenviarPedidoModificado = async ({ pedidoId, mesaNumero, cartItems, total, tiempoEstimado }) => {
  console.log('🔄🔄🔄 reenviarPedidoModificado LLAMADO');
  console.log('🔄 pedidoId:', pedidoId);
  console.log('🔄 cartItems:', cartItems.length);

  try {
    // 1. BORRAR todos los items del pedido
    const { error: deleteError, count: deleteCount } = await supabase
      .from('pedido_items')
      .delete({ count: 'exact' })
      .eq('pedido_id', pedidoId);

    console.log('🗑️ Items borrados:', deleteCount, 'Error:', deleteError);

    if (deleteError) throw deleteError;

    // 2. INSERTAR los nuevos items
    const itemsToInsert = cartItems.map(item => ({
      pedido_id: pedidoId,
      producto_id: item.id,
      cantidad: item.cantidad,
      estado: 'pendiente',
    }));

    const { error: insertError, data: insertData } = await supabase
      .from('pedido_items')
      .insert(itemsToInsert)
      .select();

    console.log('📦 Items insertados:', insertData?.length, 'Error:', insertError);

    if (insertError) throw insertError;

    // 3. Actualizar el pedido
    const { error: pedidoError } = await supabase
      .from('pedidos')
      .update({
        estado: 'pendiente',
        total: total,
        tiempo_estimado_total: tiempoEstimado,
      })
      .eq('id', pedidoId);

    if (pedidoError) throw pedidoError;

    console.log('✅ Pedido actualizado');

    // 4. Notificar al mozo
    await enviarNotificacionPushAsync({
      targetRole: 'mozo',
      title: '📝 Pedido Corregido',
      body: `La Mesa #${mesaNumero || '?'} reenvió su pedido modificado.`,
      data: { pedidoId, mesaNumero }
    });

    console.log('🔄✅ FIN reenviarPedidoModificado');

    return { success: true };
  } catch (error) {
    console.error('🔄❌ Error al reenviar pedido modificado:', error.message);
    return { success: false, error: error.message };
  }
};

export const confirmarRecepcionPedido = async ({ pedidoId }) => {
  const { data: pedido } = await supabase
    .from('pedidos')
    .select('mesas(numero)')
    .eq('id', pedidoId)
    .single();

  const mesaNumero = pedido?.mesas?.numero || '?';

  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'recibido' })
    .eq('id', pedidoId);

  if (error) return { success: false, error: error.message };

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