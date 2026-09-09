import { obtenerPlantillaEmail } from "./templates/index.ts";

declare const Deno: any;

Deno.serve(async (req: Request) => {
  const { email, nombre, tipo, datosExtra } = await req.json();
  const senderEmail = Deno.env.get("SENDER_EMAIL") || "notificaciones@hallobeer.site";
  console.log("Sending email from:", senderEmail, "to:", email);

  const { asunto, html } = obtenerPlantillaEmail(tipo, nombre, datosExtra);

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "accept": "application/json",
      "api-key": Deno.env.get("EMAIL_API_KEY") || "",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "HalloBeer RestoApp", email: senderEmail },
      replyTo: { name: "HalloBeer RestoApp", email: "notificaciones@hallobeer.site" },
      to: [{ email: email, name: nombre }],
      subject: asunto,
      htmlContent: html,
    }),
  });

  const result = await res.json();

  return new Response(
    JSON.stringify({ ok: res.ok, result }),
    { headers: { "Content-Type": "application/json" } }
  );
});
