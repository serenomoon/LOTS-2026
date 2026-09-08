import { getAprobadoTemplate } from "./aprobado.ts";
import { getRechazadoTemplate } from "./rechazado.ts";
import { getReservaTemplate } from "./reserva.ts";
import { getDeliveryTemplate } from "./delivery.ts";
import { getFacturaTemplate } from "./factura.ts";

export function obtenerPlantillaEmail(
  tipo: string,
  nombre: string,
  datosExtra: Record<string, any> = {}
) {
  switch (tipo) {
    case "aprobado":
      return getAprobadoTemplate(nombre);
    case "rechazado":
      return getRechazadoTemplate(nombre);
    case "reserva":
      return getReservaTemplate(nombre, datosExtra.fecha, datosExtra.hora, datosExtra.mesa);
    case "delivery":
      return getDeliveryTemplate(nombre, datosExtra.direccion, datosExtra.tiempoEstimado);
    case "factura":
      return getFacturaTemplate(nombre, datosExtra.total, datosExtra.detalle);
    default:
      return getAprobadoTemplate(nombre);
  }
}
