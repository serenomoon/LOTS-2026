import { supabase } from "@/lib/supabase";

const enviarNotificacion = async ({
  destinatarios,
  titulo,
  mensaje,
  data = {},
}) => {
  try {
    // Buscar los usuarios que correspondan a los destinatarios
    const { data: usuarios, error } = await supabase
      .from("perfiles")
      .select("push_token")
      .in("rol", destinatarios)
      .not("push_token", "is", null);

    if (error) throw error;

    if (!usuarios || usuarios.length === 0) {
      console.log("⚠️ No hay destinatarios con token registrado");
      return;
    }

    const tokens = usuarios.map((usuario) => usuario.push_token);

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

export { enviarNotificacion };