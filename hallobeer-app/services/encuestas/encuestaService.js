import { supabase } from "@/lib/supabase";

export const obtenerEstadisticaEncuestas = async () => {
    try {
        const { data, error } = await supabase
            .from('encuestas')
            .select('*');

        if (error) throw error;

        return { ok: true, data };
    } catch (error) {
        return { ok: false, error: error.message };
    }
};

export const enviarEncuesta = async ({ atencion, comida, experiencia, comentario, userId, isAnon = false }) => {
    try {
        if (isAnon) {
            return { ok: false, error: 'Los clientes anónimos no pueden responder encuestas.' };
        }

        const payload = {
            atencion,
            comida,
            experiencia,
            comentario,
            perfil_id: userId
        };

        const { data, error } = await supabase
            .from('encuestas')
            .insert(payload);

        if (error) throw error;
        return { ok: true, data };
    } catch (error) {
        console.error('Error al enviar encuesta:', error.message);
        return { ok: false, error: error.message };
    }
};

export const suscribirCambiosEncuestasDB = (onNuevoRegistro) => {
    return supabase.channel('encuestas_cambios')
        .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'encuestas' },
            (payload) => {
                console.log('📡 Nueva encuesta recibida en realtime:', payload.new);
                onNuevoRegistro(payload.new);
            }
        )
        .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
                console.log('✅ Suscrito a nuevas encuestas en tiempo real.');
            }
        });
};

export const removerSubscripcionEncuestasDB = (channel) => {
    if (channel) {
        supabase.removeChannel(channel);
        console.log('❌ Suscripción a encuestas cancelada.');
    }
};
