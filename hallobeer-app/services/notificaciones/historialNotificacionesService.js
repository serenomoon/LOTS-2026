import { supabase } from "@/lib/supabase";

export const obtenerNotificaciones = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('notificaciones')
      .select('*')
      .eq('usuario_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('❌ Error obteniendo notificaciones:', error);
    return { ok: false, error: error.message };
  }
};

export const contarNoLeidas = async (userId) => {
  try {
    const { count, error } = await supabase
      .from('notificaciones')
      .select('*', { count: 'exact', head: true })
      .eq('usuario_id', userId)
      .eq('leida', false);

    if (error) throw error;
    return { ok: true, count: count || 0 };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const marcarComoLeida = async (notificacionId) => {
  try {
    const { error } = await supabase
      .from('notificaciones')
      .update({ leida: true })
      .eq('id', notificacionId);

    if (error) throw error;
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const marcarTodasComoLeidas = async (userId) => {
  try {
    const { error } = await supabase
      .from('notificaciones')
      .update({ leida: true })
      .eq('usuario_id', userId)
      .eq('leida', false);

    if (error) throw error;
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const eliminarNotificacion = async (notificacionId) => {
  try {
    const { error } = await supabase
      .from('notificaciones')
      .delete()
      .eq('id', notificacionId);

    if (error) throw error;
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
