import { supabase } from "../lib/supabase"




export const subscribeToRealtimeNotifications = (user, onNotification) => {

    if (!user || !onNotification) {
        return () => { };
    }

    //Abrir canal de WebSockets en supabase identificado con el id del user
    const channel = supabase.channel(`realtime-user-${user.id}`);

    //Escucha la tabla pedidos: en cuanto se modifique la tabla, manda un payload para hacer la notificación
    channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        (payload) => {
            const pedido = payload.new;
            if (!pedido) return;

            // 1. Notificar a Cocina / Bar cuando un mozo confirma el pedido
            if ((user.rol === 'cocinero' || user.rol === 'bartender') && pedido.estado === 'confirmado') {
                onNotification({
                    title: '🍳 Nuevo Pedido',
                    message: `El pedido #${pedido.id.slice(0, 5)} requiere preparación.`,
                    type: 'info'
                });
            }
            // 2. Notificar al Mozo cuando la cocina o bar marca el pedido como 'listo'
            else if (user.rol === 'mozo' && pedido.estado === 'listo') {
                onNotification({
                    title: '🛎️ Pedido Listo',
                    message: `Un pedido está listo para servir.`,
                    type: 'success'
                });
            }
        }
    );

    //Escucha la tabla lista_espera
    channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lista_espera' },
        (payload) => {
            const registro = payload.new;
            if (!registro) return;

            // Verificar si el cambio corresponde al cliente logueado
            const esSuMesa = (user.id === registro.cliente_registrado_id) || (user.id === registro.cliente_anonimo_id);

            if (esSuMesa && registro.estado === 'asignado') {
                onNotification({
                    title: '🔔 ¡Tu mesa está lista!',
                    message: 'El Metre te asignó tu mesa. Acercate al salón.',
                    type: 'success'
                });
            }
        }
    );


    //Envía el pedido ya con la notificación
    channel.subscribe();

    //limpia el canal
    return () => {
        supabase.removeChannel(channel);
    };
};

