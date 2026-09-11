import { supabase } from "../lib/supabase";
import { sendPushNotificationAsync } from "./pushService";

const normalizeProductType = (value) => {
    const rawType = value ?? '';
    const normalized = String(rawType).toLowerCase().trim();

    if (["bebida", "trago", "drink", "cocktail", "barra", "cerveza", "vino", "licor"].includes(normalized)) {
        return "bebida";
    }

    if (["plato", "comida", "food", "entrada", "principal", "postre", "hamburguesa", "pizza", "milanesa"].includes(normalized)) {
        return "plato";
    }

    return null;
};

const getProductType = (item = {}) => {
    return normalizeProductType(item?.tipo ?? item?.categoria ?? item?.category ?? item?.tipoProducto) ?? "plato";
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

    const tienePlatos = (itemsPedido || []).some(item => normalizeProductType(item.productos?.tipo) === 'plato');
    const tieneBebidas = (itemsPedido || []).some(item => normalizeProductType(item.productos?.tipo) === 'bebida');

    const { error } = await supabase
        .from('pedidos')
        .update({ estado: 'confirmado' })
        .eq('id', pedidoId);

    if (error) {
        console.error('Error al confirmar pedido en Supabase:', error.message);
        return { success: false, error: error.message };
    }

    if (tienePlatos) {
        await sendPushNotificationAsync({
            targetRole: 'cocinero',
            title: '🍳 ¡Nuevo Pedido!',
            body: `La Mesa #${mesaNumero} envió una comanda para preparar.`,
            data: { pedidoId, mesaNumero, sector: 'cocina' }
        });
    }

    if (tieneBebidas) {
        await sendPushNotificationAsync({
            targetRole: 'bartender',
            title: '🍺 ¡Nuevo Pedido de Bebidas!',
            body: `La Mesa #${mesaNumero} pidió bebidas.`,
            data: { pedidoId, mesaNumero, sector: 'bar' }
        });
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
        await sendPushNotificationAsync({
            targetUserIds: [clienteId],
            title: '⚠️ Pedido Rechazado',
            body: `Tu pedido de la Mesa #${mesaNumero || '?'} fue rechazado por el mozo. Por favor, modifícalo y volvé a enviarlo.`,
            data: { pedidoId, mesaNumero }
        });
    }

    return { success: true };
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

        // 3. Actualizar estado del pedido a pendiente y el nuevo total
        const { error: pedidoError } = await supabase
            .from('pedidos')
            .update({
                estado: 'pendiente',
                total: total,
                tiempo_estimado_total: tiempoEstimado,
                updated_at: new Date().toISOString()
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
            const producto = productoPorId.get(item.id) ?? { tipo: getProductType(item), nombre: item.nombre };
            const tipoActual = normalizeProductType(producto.tipo) || getProductType(item);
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