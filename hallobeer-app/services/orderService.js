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