import { supabase } from "@/lib/supabase";

export const obtenerClientesPendientes = async () => {
    try {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*')
            .eq('rol', 'cliente')
            .eq('estado', 'pendiente');

        if (error) throw error;

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
}

export const aprobarCliente = async (clienteId) => {
    try {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ estado: 'aprobado' })
            .eq('id', clienteId)
        if (error) throw error;

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
}

export const rechazarCliente = async (clienteId) => {
    try {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ estado: 'rechazado' }) // 👈 'rechazado'
            .eq('id', clienteId);

        if (error) throw error;

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
};

