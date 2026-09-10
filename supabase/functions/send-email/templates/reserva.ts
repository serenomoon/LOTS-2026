export function getReservaTemplate(nombre: string, fecha?: string, hora?: string, mesa?: string) {
  return {
    asunto: "Confirmación de Reserva - HalloBeer 🍺",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Montserrat', 'Trebuchet MS', Arial, sans-serif; background-color: #0D3830; border-radius: 20px; overflow: hidden; border: 2px solid #5AD89E; color: #E9FBF3; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header con Logo Oficial HalloBeer -->
        <div style="background-color: #146850; padding: 24px 20px; text-align: center; border-bottom: 3px solid #5AD89E;">
          <img src="https://qvohlamcnerjtrmdlflc.supabase.co/storage/v1/object/public/assets/logo.png" alt="HalloBeer RestoApp" style="max-height: 80px; width: auto; display: block; margin: 0 auto 8px auto;" />
          <p style="color: #C6F4DE; margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; font-family: 'Montserrat', sans-serif;">Reserva de Mesa</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: #124F3F; margin: 20px; border-radius: 16px; border: 1px solid #33C289;">
          <div style="display: inline-block; background-color: rgba(90,216,158,0.2); color: #5AD89E; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 20px; border: 1px solid #5AD89E; font-family: 'Montserrat', sans-serif;">
            📅 RESERVA CONFIRMADA
          </div>
          
          <h2 style="color: #E9FBF3; margin: 0 0 14px 0; font-size: 22px; font-weight: 900; font-family: 'Montserrat', sans-serif;">¡Hola ${nombre}!</h2>
          <p style="color: #C6F4DE; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0; font-family: 'Montserrat', sans-serif;">
            Tu reserva en <strong>HalloBeer</strong> fue confirmada con éxito.
          </p>

          <!-- Ficha de Reserva -->
          <div style="background-color: #0D3830; padding: 20px; border-radius: 14px; border: 1.5px solid #33C289; margin-bottom: 20px;">
            ${fecha ? `<p style="margin: 6px 0; color: #E9FBF3; font-size: 15px; font-family: 'Montserrat', sans-serif;"><strong>📅 Fecha:</strong> ${fecha}</p>` : ''}
            ${hora ? `<p style="margin: 6px 0; color: #E9FBF3; font-size: 15px; font-family: 'Montserrat', sans-serif;"><strong>⏰ Hora:</strong> ${hora}</p>` : ''}
            ${mesa ? `<p style="margin: 6px 0; color: #5AD89E; font-size: 16px; font-weight: 900; font-family: 'Montserrat', sans-serif;"><strong>🪑 Mesa:</strong> ${mesa}</p>` : ''}
          </div>

          <p style="color: #C6F4DE; font-size: 13px; margin: 0; font-family: 'Montserrat', sans-serif;">
            Te pedimos tolerancia máxima de 15 minutos de puntualidad. ¡Te esperamos!
          </p>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #91E8BE; font-size: 12px; font-weight: 700; background-color: #082621; font-family: 'Montserrat', sans-serif;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
