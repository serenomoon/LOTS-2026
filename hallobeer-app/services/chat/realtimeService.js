import { supabase } from "../../lib/supabase";

export const subscribeToRealtimeNotifications = (user, onNotification) => {
    if (!user || !onNotification) {
        return () => { };
    }

    const channelId = `realtime-user-${user.id}-${Math.random().toString(36).substring(2, 7)}`;
    const channel = supabase.channel(channelId);


    channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        (payload) => {
            const pedido = payload.new;
            if (!pedido) return;

            if ((user.rol === 'cocinero' || user.rol === 'bartender') && pedido.estado === 'confirmado') {
                onNotification({
                    title: '🍳 Nuevo Pedido',
                    message: `El pedido #${pedido.id.slice(0, 5)} requiere preparación.`,
                    type: 'info'
                });
            }
            else if (user.rol === 'mozo' && pedido.estado === 'listo') {
                onNotification({
                    title: '🛎️ Pedido Listo',
                    message: `Un pedido está listo para servir.`,
                    type: 'success'
                });
            }
        }
    );

    channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lista_espera' },
        (payload) => {
            const registro = payload.new;
            if (!registro) return;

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

    channel.subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
};
