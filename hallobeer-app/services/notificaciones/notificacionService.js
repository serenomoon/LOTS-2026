import { supabase } from "@/lib/supabase";
import { Platform } from "react-native";

const enviarNotificacion = async ({
  destinatarios,
  titulo,
  mensaje,
  data = {},
}) => {
  try {
    let tokens = [];
    let usuariosIds = [];

    if (destinatarios.includes("cliente") && data.clienteId) {
      const { data: cliente, error: clienteError } = await supabase
        .from("perfiles")
        .select("push_token")
        .eq("id", data.clienteId)
        .maybeSingle();

      if (clienteError) {
        console.error("❌ Error buscando cliente:", clienteError);
      } else {
        usuariosIds.push(data.clienteId);
        if (cliente?.push_token) {
          tokens.push(cliente.push_token);
        } else {
          console.warn("⚠️ Cliente sin token (se guardará en BD igual)");
        }
      }
    }

    const otrosRoles = destinatarios.filter(r => r !== "cliente");
    if (otrosRoles.length > 0) {
      const { data: usuarios, error } = await supabase
        .from("perfiles")
        .select("id, push_token")
        .in("rol", otrosRoles);

      if (error) {
        if (error.code === '22P02') {
          console.warn('⚠️ Rol no válido:', otrosRoles);
        } else {
          throw error;
        }
      }

      if (usuarios && usuarios.length > 0) {
        const validTokens = usuarios.map(u => u.push_token).filter(Boolean);
        tokens = [...tokens, ...validTokens];
        usuariosIds = [...usuariosIds, ...usuarios.map(u => u.id)];
      }
    }

    if (usuariosIds.length > 0) {
      const notificacionesAGuardar = usuariosIds.map(uid => ({
        usuario_id: uid,
        titulo,
        mensaje,
        tipo: data.type || 'general',
        data: data,
        leida: false,
        created_at: new Date().toISOString()
      }));

      const { data: insertadas, error: dbError } = await supabase
        .from('notificaciones')
        .insert(notificacionesAGuardar)
        .select();

      if (dbError) {
        console.error('❌ Error guardando notificaciones en BD:', dbError);
      }
    }

    if (tokens.length > 0) {
      const response = await fetch(
        "https://exp.host/--/api/v2/push/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: tokens,
            title: titulo,
            body: mensaje,
            sound: "default",
            data,
          }),
        }
      );

      const result = await response.json();
      return { ok: true, push: result, guardadas: usuariosIds.length };
    } else {
      return { ok: true, guardadas: usuariosIds.length };
    }
  } catch (error) {
    console.error("❌ Error enviando notificación:", error);
    return { ok: false, error: error.message };
  }
};

export const notificarAsignacionMesa = async ({
  clienteId,
  clienteNombre,
  mesaNumero,
  mesaId,
}) => {
  try {
    await enviarNotificacion({
      destinatarios: ["cliente"],
      titulo: "¡Mesa Asignada!",
      mensaje: `Hola ${clienteNombre || "cliente"}, se te ha asignado la Mesa #${mesaNumero}. ¡Buen provecho!`,
      data: {
        type: "mesa_asignada",
        mesaId: mesaId,
        mesaNumero: mesaNumero,
        clienteId: clienteId,
        screen: "menu",
      },
    });

    await enviarNotificacion({
      destinatarios: ["admin", "metre"],
      titulo: "Mesa Asignada",
      mensaje: `Cliente ${clienteNombre} asignado a la Mesa #${mesaNumero}`,
      data: {
        type: "mesa_asignada",
        mesaId: mesaId,
        mesaNumero: mesaNumero,
        clienteId: clienteId,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("❌ Error en notificarAsignacionMesa:", error);
    return { success: false, error: error.message };
  }
};

export const enviarNotificacionDirecta = async (token, titulo, mensaje, data) => {
  if (Platform.OS === 'web') {
    return { success: true, simulated: true };
  }
  try {
    if (!token) return;

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: token,
        title: titulo,
        body: mensaje,
        sound: "default",
        data,
      }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(error.message);
  }
};

export { enviarNotificacion };
