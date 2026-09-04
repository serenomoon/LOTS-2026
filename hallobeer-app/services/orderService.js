import { supabase } from "../lib/supabase";
import { sendPushNotificationAsync } from "./pushService";

export const confirmarPedido = async ({ pedidoId, mesaNumero }) => {

    // Actualizar el estado a 'confirmado' en la tabla pedidos en Supabase
    const { error } = await supabase
        .from('pedidos')
        .update({
            estado: 'confirmado',
        })
        .eq('id', pedidoId);

    if (error) {
        console.error('Error al confirmar pedido en Supabase:', error.message);
        return { success: false, error: error.message };
    }

    // Notificar a la cocina y bar por su rol
    await sendPushNotificationAsync({
        targetRole: 'cocinero',
        title: '🍳 ¡Nuevo Pedido!',
        body: `La Mesa #${mesaNumero} envió una comanda para preparar.`,
        data: { pedidoId, mesaNumero }
    });

    await sendPushNotificationAsync({
        targetRole: 'bartender',
        title: '🍺 ¡Nuevo Pedido de Bebidas!',
        body: `La Mesa #${mesaNumero} pidió bebidas.`,
        data: { pedidoId, mesaNumero }
    });

    return { success: true };
}

export const marcarPedidoListo = async ({ pedidoId, mozoId, mesaNumero }) => {
    // Actualizar el estado a 'listo' en la tabla pedidos en Supabase
    const { error } = await supabase
        .from('pedidos')
        .update({
            estado: 'listo',
        })
        .eq('id', pedidoId);

    if (error) {
        console.error('Error al marcar pedido listo en Supabase:', error.message);
        return { success: false, error: error.message };
    }

    // Notificar al mozo asignado o a todos los mozos por su rol
    if (mozoId) {
        await sendPushNotificationAsync({
            targetUserIds: [mozoId],
            title: '🛎️ ¡Pedido Listo!',
            body: `El pedido de la Mesa #${mesaNumero} está listo para servir.`,
            data: { pedidoId, mesaNumero }
        });
    } else {
        await sendPushNotificationAsync({
            targetRole: 'mozo',
            title: '🛎️ ¡Pedido Listo!',
            body: `Un pedido de la Mesa #${mesaNumero} está listo para entregar.`,
            data: { pedidoId, mesaNumero }
        });
    }

    return { success: true };
};

export const crearPedido = async ({ userId, cartItems, total, tiempoEstimado }) => {
    try {
        // --- INICIO PLACEHOLDER MESA ---
        // Buscamos cualquier mesa existente para asignarla temporalmente y evitar el error NOT NULL
        const { data: mesaData, error: mesaError } = await supabase
            .from('mesas')
            .select('id')
            .limit(1)
            .single();
            
        if (!mesaData || !mesaData.id) {
            throw new Error("No hay mesas cargadas en la BD para usar como placeholder.");
        }
        
        const mesaIdPlaceholder = mesaData.id;
        // --- FIN PLACEHOLDER MESA ---

        // 1. Insertar el pedido
        const { data: pedidoData, error: pedidoError } = await supabase
            .from('pedidos')
            .insert({
                cliente_registrado_id: userId,
                mesa_id: mesaIdPlaceholder,
                estado: 'pendiente', // Asumimos 'pendiente' como estado inicial
                total: total,
                tiempo_estimado_total: tiempoEstimado
            })
            .select()
            .single();

        if (pedidoError) throw pedidoError;

        const pedidoId = pedidoData.id;

        // 2. Insertar los items del pedido
        const itemsToInsert = cartItems.map(item => ({
            pedido_id: pedidoId,
            producto_id: item.id,
            cantidad: item.cantidad,
            estado: 'pendiente' // Asumimos 'pendiente'
        }));

        const { error: itemsError } = await supabase
            .from('pedido_items')
            .insert(itemsToInsert);

        if (itemsError) throw itemsError;

        // Notificar a la cocina/bar (opcional en esta etapa de creación, 
        // pero podemos reutilizar la lógica de confirmarPedido si se confirma directo)
        
        return { success: true, pedidoId };
    } catch (error) {
        console.error('Error al crear pedido:', error.message);
        return { success: false, error: error.message };
    }
};