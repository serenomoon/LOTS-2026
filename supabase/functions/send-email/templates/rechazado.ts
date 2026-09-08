export function getRechazadoTemplate(nombre: string) {
  return {
    asunto: "Solicitud de Registro - HalloBeer 🍺",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Nunito', Arial, sans-serif; background-color: #280C36; border-radius: 20px; overflow: hidden; border: 2px solid #EF4444; color: #FBF4E6; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header Rojo / Bordó -->
        <div style="background-color: #380D0D; padding: 32px 20px; text-align: center; border-bottom: 3px solid #EF4444;">
          <h1 style="color: #FCA5A5; margin: 0; font-size: 36px; font-weight: 900; font-family: 'Creepster', 'Nunito', sans-serif; letter-spacing: 2px;">HalloBeer</h1>
          <p style="color: #EF4444; margin: 8px 0 0 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px;">Notificación de Estado</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: rgba(239,68,68,0.1); margin: 20px; border-radius: 16px; border: 1.5px solid #EF4444;">
          <div style="display: inline-flex; align-items: center; background-color: #EF4444; color: #ffffff; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 20px;">
            ✕ SOLICITUD RECHAZADA
          </div>
          
          <h2 style="color: #FCA5A5; margin: 0 0 14px 0; font-size: 22px; font-weight: 900;">Hola ${nombre},</h2>
          <p style="color: #FBF4E6; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">
            Lamentamos informarte que tu solicitud de registro en <strong>HalloBeer</strong> ha sido rechazada por el equipo de supervisión tras verificar la documentación ingresada.
          </p>
          <p style="color: #FCA5A5; font-size: 14px; line-height: 1.6; margin: 0;">
            Si creés que esto se debió a un error en los datos de tu DNI o foto, podés comunicarte con nuestro equipo de atención.
          </p>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #FCA5A5; font-size: 12px; font-weight: 700; background-color: #1A0505;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
