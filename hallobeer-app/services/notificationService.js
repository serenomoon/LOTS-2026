import { supabase } from "@/lib/supabase";

const enviarNotificacion = async ({
  destinatarios,
  titulo,
  mensaje,
  data = {},
}) => {
  try {
    let tokens = [];
    
    // ✅ Si el destinatario es "cliente", buscar por clienteId
    if (destinatarios.includes("cliente") && data.clienteId) {
      // Buscar token del cliente por ID
      const { data: cliente, error: clienteError } = await supabase
        .from("perfiles")
        .select("push_token")
        .eq("id", data.clienteId)
        .maybeSingle();

      if (clienteError) {
        console.log("⚠️ Error buscando cliente:", clienteError);
      } else if (cliente?.push_token) {
        tokens.push(cliente.push_token);
        console.log("✅ Token de cliente encontrado");
      } else {
        console.log("⚠️ Cliente sin token de notificación");
      }
    }

    // ✅ Si hay otros roles (admin, supervisor, etc.)
    const otrosRoles = destinatarios.filter(r => r !== "cliente");
    if (otrosRoles.length > 0) {
      const { data: usuarios, error } = await supabase
        .from("perfiles")
        .select("push_token")
        .in("rol", otrosRoles)
        .not("push_token", "is", null);

      if (error) {
        // Si el error es por el enum, ignorar
        if (error.code === '22P02') {
          console.warn('⚠️ Rol no válido en enum:', otrosRoles);
        } else {
          throw error;
        }
      }

      if (usuarios && usuarios.length > 0) {
        const tokensOtros = usuarios.map((usuario) => usuario.push_token);
        tokens = [...tokens, ...tokensOtros];
      }
    }

    if (tokens.length === 0) {
      console.log("⚠️ No hay destinatarios con token registrado");
      return;
    }

    console.log("🔔 Destinatarios:", destinatarios);
    console.log("🔔 Tokens encontrados:", tokens);

    const response = await fetch(
      "https://exp.host/--/api/v2/push/send",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
    console.log("✅ Notificaciones enviadas:", result);
    return result;
  } catch (error) {
    console.error("❌ Error enviando notificación:", error);
  }
};

// ✅ Función específica para notificar asignación de mesa
export const notificarAsignacionMesa = async ({
  clienteId,
  clienteNombre,
  mesaNumero,
  mesaId,
}) => {
  try {
    // Enviar al cliente (sin email, usando clienteId)
    await enviarNotificacion({
      destinatarios: ["cliente"],
      titulo: "🪑 ¡Mesa Asignada!",
      mensaje: `Hola ${clienteNombre || "cliente"}, se te ha asignado la Mesa #${mesaNumero}. ¡Buen provecho!`,
      data: {
        type: "mesa_asignada",
        mesaId: mesaId,
        mesaNumero: mesaNumero,
        clienteId: clienteId,
        screen: "menu",
      },
    });

    // También notificar al admin y metre (sin supervisor)
    await enviarNotificacion({
      destinatarios: ["admin", "metre"], // ✅ Quitar supervisor
      titulo: "🪑 Mesa Asignada",
      mensaje: `Cliente ${clienteNombre} asignado a la Mesa #${mesaNumero}`,
      data: {
        type: "mesa_asignada",
        mesaId: mesaId,
        mesaNumero: mesaNumero,
        clienteId: clienteId,
      },
    });

    console.log(`✅ Notificaciones de asignación de mesa enviadas`);
    return { success: true };
  } catch (error) {
    console.error("❌ Error en notificarAsignacionMesa:", error);
    return { success: false, error: error.message };
  }
};

export const enviarNotificacionDirecta = async (token, titulo, mensaje, data) => {
  try {
    if (!token) return;

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: token,        // <- El token individual del cliente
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