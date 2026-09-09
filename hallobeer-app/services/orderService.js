import { supabase } from "../lib/supabase";
import { sendPushNotificationAsync } from "./pushService";

const getProductType = (item = {}) => {
    const rawType = item?.tipo ?? item?.categoria ?? item?.category ?? item?.tipoProducto ?? "";
    const normalized = String(rawType).toLowerCase().trim();

    if (["bebida", "trago", "drink", "cocktail", "barra"].includes(normalized)) {
        return "bebida";
    }

    if (["plato", "comida", "food", "entrada", "principal", "postre"].includes(normalized)) {
        return "plato";
    }

    return "plato";
};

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

        const itemsPorSector = {
            plato: cartItems.filter(item => getProductType(item) === 'plato'),
            bebida: cartItems.filter(item => getProductType(item) === 'bebida')
        };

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
        const itemsToInsert = cartItems.map(item => ({
            pedido_id: pedidoId,
            producto_id: item.id,
            cantidad: item.cantidad,
            estado: 'pendiente'
        }));

        const { error: itemsError } = await supabase
            .from('pedido_items')
            .insert(itemsToInsert);

        if (itemsError) throw itemsError;

        // 5. Notificar a cocina y/o bar según corresponda
        if (itemsPorSector.plato.length > 0) {
            await sendPushNotificationAsync({
                targetRole: 'cocinero',
                title: '🍳 ¡Nueva comanda de cocina!',
                body: `La Mesa #${mesaNumero || mesa.numero} pidió: ${platosResumen || 'Platos'}.`,
                data: { pedidoId, mesaNumero: mesaNumero || mesa.numero, sector: 'cocina' }
            });
        }

        if (itemsPorSector.bebida.length > 0) {
            await sendPushNotificationAsync({
                targetRole: 'bartender',
                title: '🍺 ¡Nueva comanda de barra!',
                body: `La Mesa #${mesaNumero || mesa.numero} pidió bebidas: ${bebidasResumen || 'Bebidas'}.`,
                data: { pedidoId, mesaNumero: mesaNumero || mesa.numero, sector: 'bar' }
            });
        }

        return { success: true, pedidoId };
    } catch (error) {
        console.error('Error al crear pedido:', error.message);
        return { success: false, error: error.message };
    }
};