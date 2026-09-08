export function getFacturaTemplate(nombre: string, total?: number | string, detalle?: any) {
  let detalleHtml = "";
  if (Array.isArray(detalle)) {
    detalleHtml = `
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; font-family: 'Montserrat', sans-serif;">
        <thead>
          <tr style="border-bottom: 1px dashed #DCC08A; color: #DCC08A; font-size: 12px; text-transform: uppercase; text-align: left;">
            <th style="padding: 6px 0;">Cant</th>
            <th style="padding: 6px 0;">Producto</th>
            <th style="padding: 6px 0; text-align: right;">Precio</th>
          </tr>
        </thead>
        <tbody>
          ${detalle.map((item: any) => `
            <tr style="border-bottom: 1px solid rgba(220,192,138,0.2); font-size: 14px; color: #FBF4E6;">
              <td style="padding: 8px 0; font-weight: 800; color: #8FD943;">${item.cantidad || 1}x</td>
              <td style="padding: 8px 0;">${item.producto || item.nombre || item.title || 'Item'}</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 700;">${typeof item.precio === 'number' ? `$${item.precio}` : (item.precio || '')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } else if (typeof detalle === 'string') {
    detalleHtml = `<div style="color: #FBF4E6; font-size: 14px; border-bottom: 1px dashed #DCC08A; padding-bottom: 14px; margin-bottom: 14px; line-height: 1.8; font-family: 'Montserrat', sans-serif;">${detalle}</div>`;
  }

  const formattedTotal = typeof total === 'string' && total.startsWith('$') ? total : `$${total || '0.00'}`;

  return {
    asunto: "Comprobante de Pago - HalloBeer 📄",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Montserrat', 'Trebuchet MS', Arial, sans-serif; background-color: #280C36; border-radius: 20px; overflow: hidden; border: 2px solid #DCC08A; color: #FBF4E6; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header con Logo Oficial HalloBeer -->
        <div style="background-color: #1C0727; padding: 24px 20px; text-align: center; border-bottom: 3px solid #DCC08A;">
          <img src="https://qvohlamcnerjtrmdlflc.supabase.co/storage/v1/object/public/assets/logo.png" alt="HalloBeer RestoApp" style="max-height: 80px; width: auto; display: block; margin: 0 auto 8px auto;" />
          <p style="color: #DCC08A; margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; font-family: 'Montserrat', 'Trebuchet MS', sans-serif;">Comprobante Digital de Consumo</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: #551B73; margin: 20px; border-radius: 16px; border: 1px solid #DCC08A;">
          <div style="display: inline-block; background-color: rgba(220,192,138,0.18); color: #DCC08A; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 20px; border: 1px solid #DCC08A; font-family: 'Montserrat', sans-serif;">
            📄 TICKET DE PAGO FINAL
          </div>
          
          <h2 style="color: #FBF4E6; margin: 0 0 14px 0; font-size: 22px; font-weight: 900; font-family: 'Montserrat', 'Trebuchet MS', sans-serif;">¡Muchas gracias por tu visita, ${nombre}!</h2>
          <p style="color: #E5C9F5; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0; font-family: 'Montserrat', sans-serif;">
            Te enviamos la factura digital con el desglose de tu consumo en el restobar:
          </p>

          <!-- Tarjeta Ticket Fiscal -->
          <div style="background-color: #3E1454; padding: 22px; border-radius: 14px; border: 1.5px solid #DCC08A; margin-bottom: 24px;">
            ${detalleHtml}
            
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px; border-top: 1.5px solid #DCC08A; padding-top: 14px; font-family: 'Montserrat', sans-serif;">
              <tr>
                <td style="color: #DCC08A; font-size: 16px; font-weight: 800; text-transform: uppercase; text-align: left; padding-top: 12px;">TOTAL FINAL:</td>
                <td style="color: #8FD943; font-size: 26px; font-weight: 900; text-align: right; text-shadow: 1px 1px 0 #280C36; padding-top: 12px;">${formattedTotal}</td>
              </tr>
            </table>
          </div>

          <p style="color: #E5C9F5; font-size: 13px; text-align: center; margin: 0; font-family: 'Montserrat', sans-serif;">
            ¡Esperamos que hayas disfrutado la experiencia HalloBeer! 🍺
          </p>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #DCC08A; font-size: 12px; font-weight: 700; background-color: #12041B; font-family: 'Montserrat', sans-serif;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
