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
