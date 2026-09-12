export function getAprobadoTemplate(nombre: string) {
  return {
    asunto: "¡Bienvenido a HalloBeer! Cuenta Aprobada 🍺",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Montserrat', 'Trebuchet MS', Arial, sans-serif; background-color: #3E1454; border-radius: 20px; overflow: hidden; border: 2px solid #8FD943; color: #FBF4E6; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header con Logo Oficial HalloBeer -->
        <div style="background-color: #1C0727; padding: 24px 20px; text-align: center; border-bottom: 3px solid #8FD943;">
          <img src="https://qvohlamcnerjtrmdlflc.supabase.co/storage/v1/object/public/assets/logo.png" alt="HalloBeer RestoApp" style="max-height: 80px; width: auto; display: block; margin: 0 auto 8px auto;" />
          <p style="color: #CD9AEA; margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; font-family: 'Montserrat', 'Trebuchet MS', sans-serif;">Restobar & Nightlife</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: #551B73; margin: 20px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.08);">
          <div style="display: inline-block; background-color: rgba(34,197,94,0.2); color: #22C55E; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; border: 1px solid #22C55E; margin-bottom: 20px; font-family: 'Montserrat', sans-serif;">
            ✓ REGISTRO APROBADO
          </div>
          
          <h2 style="color: #FBF4E6; margin: 0 0 14px 0; font-size: 22px; font-weight: 900; font-family: 'Montserrat', 'Trebuchet MS', sans-serif;">¡Hola ${nombre}!</h2>
          <p style="color: #E5C9F5; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0; font-family: 'Montserrat', sans-serif;">
            Nos alegra informarte que tu cuenta en <strong>HalloBeer</strong> ha sido aprobada por el equipo de supervisión.
          </p>
          <p style="color: #E5C9F5; font-size: 15px; line-height: 1.6; margin: 0 0 28px 0; font-family: 'Montserrat', sans-serif;">
            Ya podés ingresar a la app para reservar tu mesa, realizar tu pedido, jugar por descuentos y pedir la cuenta.
          </p>

          <div style="text-align: center; margin: 28px 0 10px 0;">
            <a href="https://hallobeer.site" style="background-color: #8FD943; color: #280C36; padding: 16px 32px; border-radius: 14px; font-weight: 900; text-decoration: none; font-size: 15px; display: inline-block; box-shadow: 0 4px 14px rgba(143,217,67,0.4); font-family: 'Montserrat', sans-serif;">
              INGRESAR A LA APP
            </a>
          </div>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #B56FDD; font-size: 12px; font-weight: 700; background-color: #280C36; font-family: 'Montserrat', sans-serif;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
