export function getDeliveryTemplate(nombre: string, direccion?: string, tiempoEstimado?: string) {
  return {
    asunto: "Pedido a Domicilio en Camino - HalloBeer 🛵",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Montserrat', 'Trebuchet MS', Arial, sans-serif; background-color: #3E1454; border-radius: 20px; overflow: hidden; border: 2px solid #F59E0B; color: #FBF4E6; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header con Logo Oficial HalloBeer -->
        <div style="background-color: #4A2800; padding: 24px 20px; text-align: center; border-bottom: 3px solid #F59E0B;">
          <img src="https://qvohlamcnerjtrmdlflc.supabase.co/storage/v1/object/public/assets/logo.png" alt="HalloBeer RestoApp" style="max-height: 80px; width: auto; display: block; margin: 0 auto 8px auto;" />
          <p style="color: #F59E0B; margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; font-family: 'Montserrat', sans-serif;">Delivery Express</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: #551B73; margin: 20px; border-radius: 16px; border: 1px solid #F59E0B;">
          <div style="display: inline-block; background-color: rgba(245,158,11,0.2); color: #F59E0B; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 20px; border: 1px solid #F59E0B; font-family: 'Montserrat', sans-serif;">
            🛵 PEDIDO EN CAMINO
          </div>
          
          <h2 style="color: #FBF4E6; margin: 0 0 14px 0; font-size: 22px; font-weight: 900; font-family: 'Montserrat', sans-serif;">¡Hola ${nombre}!</h2>
          <p style="color: #E5C9F5; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0; font-family: 'Montserrat', sans-serif;">
            Tu pedido a domicilio fue procesado y el repartidor ya está en viaje.
          </p>

          <!-- Ficha de Envío -->
          <div style="background-color: #280C36; padding: 20px; border-radius: 14px; border: 1.5px solid #F59E0B; margin-bottom: 20px;">
            ${direccion ? `<p style="margin: 6px 0; color: #FBF4E6; font-size: 15px; font-family: 'Montserrat', sans-serif;"><strong>📍 Dirección:</strong> ${direccion}</p>` : ''}
            ${tiempoEstimado ? `<p style="margin: 6px 0; color: #FCD34D; font-size: 16px; font-weight: 900; font-family: 'Montserrat', sans-serif;"><strong>⏱️ Tiempo estimado:</strong> ${tiempoEstimado}</p>` : ''}
          </div>

          <p style="color: #E5C9F5; font-size: 13px; margin: 0; font-family: 'Montserrat', sans-serif;">
            Podés seguir el recorrido en vivo y comunicarte con el repartidor desde la app.
          </p>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #FCD34D; font-size: 12px; font-weight: 700; background-color: #261400; font-family: 'Montserrat', sans-serif;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
