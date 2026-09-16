import { supabase } from "@/lib/supabase";
import { enviarNotificacion } from "../notificaciones/notificacionService";

export const obtenerMensajes = async (mesaID) => {
    try {
        const { data, error } = await supabase
            .from('mensajes_chat')
            .select('*, perfiles:remitente_id(nombre, apellido, rol)')
            .eq('pedido_id', mesaID)
            .order('created_at', { ascending: true });

        if (error) throw error;

        return data;
    }
    catch (error) {
        console.error("Error en obtenerMensajes:", error.message);
        return [];
    }
};

export const enviarMensaje = async ({ mesaId, remitenteId, clienteId, mensaje, esMozo }) => {
    try {
        const { data, error } = await supabase
            .from('mensajes_chat')
            .insert({
                pedido_id: mesaId,
                remitente_id: remitenteId,
                mensaje: mensaje.trim()
            })
            .select()
            .single();

        if (error) throw error;

        if (esMozo === false) {
            await enviarNotificacion({ destinatarios: ['mozo'], titulo: '💬 Consulta de Mesa', mensaje: mensaje });
        } else {
            await enviarNotificacion({
                destinatarios: ['cliente'],
                titulo: '💬 Respuesta del Mozo',
                mensaje: mensaje,
                data: { clienteId: clienteId }
            });
        }

        return data;

    } catch (error) {
        console.error("Error en enviarMensaje:", error.message);
        return { ok: false, error: error.message };
    }
};

export const suscribirMensajesMesa = (mesaId, callback) => {
    const channelId = `chat-mesa-${mesaId}-${Math.random().toString(36).substring(2, 7)}`;
    const channel = supabase
        .channel(channelId)

        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'mensajes_chat',
                filter: `pedido_id=eq.${mesaId}`
            },
            (payload) => {
                callback(payload.new);
            }
        )
        .subscribe();

    return channel;
};
