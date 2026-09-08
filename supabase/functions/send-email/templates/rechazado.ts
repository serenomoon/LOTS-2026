export function getRechazadoTemplate(nombre: string) {
  return {
    asunto: "Solicitud de Registro - HalloBeer 🍺",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Montserrat', 'Trebuchet MS', Arial, sans-serif; background-color: #280C36; border-radius: 20px; overflow: hidden; border: 2px solid #EF4444; color: #FBF4E6; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header con Logo Oficial HalloBeer -->
        <div style="background-color: #380D0D; padding: 24px 20px; text-align: center; border-bottom: 3px solid #EF4444;">
          <img src="https://qvohlamcnerjtrmdlflc.supabase.co/storage/v1/object/public/assets/logo.png" alt="HalloBeer RestoApp" style="max-height: 80px; width: auto; display: block; margin: 0 auto 8px auto;" />
          <p style="color: #EF4444; margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; font-family: 'Montserrat', sans-serif;">Notificación de Estado</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: rgba(239,68,68,0.1); margin: 20px; border-radius: 16px; border: 1.5px solid #EF4444;">
          <div style="display: inline-block; background-color: #EF4444; color: #ffffff; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 20px; font-family: 'Montserrat', sans-serif;">
            ✕ SOLICITUD RECHAZADA
          </div>
          
          <h2 style="color: #FCA5A5; margin: 0 0 14px 0; font-size: 22px; font-weight: 900; font-family: 'Montserrat', sans-serif;">Hola ${nombre},</h2>
          <p style="color: #FBF4E6; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0; font-family: 'Montserrat', sans-serif;">
            Lamentamos informarte que tu solicitud de registro en <strong>HalloBeer</strong> ha sido rechazada por el equipo de supervisión tras verificar la documentación ingresada.
          </p>
          <p style="color: #FCA5A5; font-size: 14px; line-height: 1.6; margin: 0; font-family: 'Montserrat', sans-serif;">
            Si creés que esto se debió a un error en los datos de tu DNI o foto, podés comunicarte con nuestro equipo de atención.
          </p>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #FCA5A5; font-size: 12px; font-weight: 700; background-color: #1A0505; font-family: 'Montserrat', sans-serif;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
