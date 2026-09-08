export function getFacturaTemplate(nombre: string, total?: number | string, detalle?: string) {
  return {
    asunto: "Comprobante de Pago - HalloBeer 📄",
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Nunito', Arial, sans-serif; background-color: #280C36; border-radius: 20px; overflow: hidden; border: 2px solid #DCC08A; color: #FBF4E6; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
        <!-- Header Hueso / Dorado Premium -->
        <div style="background-color: #1C0727; padding: 32px 20px; text-align: center; border-bottom: 3px solid #DCC08A;">
          <h1 style="color: #8FD943; margin: 0; font-size: 36px; font-weight: 900; font-family: 'Creepster', 'Nunito', sans-serif; letter-spacing: 2px;">HalloBeer</h1>
          <p style="color: #DCC08A; margin: 8px 0 0 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px;">Comprobante Digital de Consumo</p>
        </div>

        <!-- Cuerpo -->
        <div style="padding: 32px 24px; background-color: #551B73; margin: 20px; border-radius: 16px; border: 1px solid #DCC08A;">
          <div style="display: inline-flex; align-items: center; background-color: rgba(220,192,138,0.18); color: #DCC08A; padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 20px; border: 1px solid #DCC08A;">
            📄 TICKET DE PAGO FINAL
          </div>
          
          <h2 style="color: #FBF4E6; margin: 0 0 14px 0; font-size: 22px; font-weight: 900;">¡Muchas gracias por tu visita, ${nombre}!</h2>
          <p style="color: #E5C9F5; font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">
            Te enviamos la factura digital con el desglose de tu consumo en el restobar:
          </p>

          <!-- Tarjeta Ticket Fiscal -->
          <div style="background-color: #3E1454; padding: 22px; border-radius: 14px; border: 1.5px solid #DCC08A; margin-bottom: 24px;">
            ${detalle ? `<div style="color: #FBF4E6; font-size: 14px; border-bottom: 1px dashed #DCC08A; padding-bottom: 14px; margin-bottom: 14px; line-height: 1.8;">${detalle}</div>` : ''}
            
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="color: #DCC08A; font-size: 16px; font-weight: 800; text-transform: uppercase;">TOTAL FINAL:</span>
              <span style="color: #8FD943; font-size: 26px; font-weight: 900; text-shadow: 1px 1px 0 #280C36;">$${total || '0.00'}</span>
            </div>
          </div>

          <p style="color: #E5C9F5; font-size: 13px; text-align: center; margin: 0;">
            ¡Esperamos que hayas disfrutado la experiencia HalloBeer! 🍺
          </p>
        </div>

        <!-- Footer -->
        <div style="padding: 18px 20px; text-align: center; color: #DCC08A; font-size: 12px; font-weight: 700; background-color: #12041B;">
          HalloBeer RestoApp © 2026 — UTN Avellaneda
        </div>
      </div>
    `,
  };
}
