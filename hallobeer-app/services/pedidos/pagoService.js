import { supabase } from '../../lib/supabase';
import { enviarNotificacionPushAsync, enviarNotificacion } from '../infra/pushService';

/**
 * 💳 pagoService.js — Gestión de Solicitud de Cuenta, Propinas, Pago y Confirmación de Cobro
 */

/**
 * Solicitud de la cuenta por el cliente
 */
/**
 * 1. Cliente solicita cobro -> Push al Mozo
 */
export const solicitarCuentaCliente = async ({
  mesaId,
  mesaNumero,
  clienteNombre = 'Cliente'
}) => {
  try {
    await enviarNotificacionPushAsync({
      destinatarios: ['mozo'],
      title: `🔔 Solicitud de Cuenta - Mesa #${mesaNumero}`,
      body: `El cliente ${clienteNombre} en la Mesa #${mesaNumero} solicita la cuenta.`,
      data: {
        type: 'solicitud_cuenta',
        mesaId,
        mesaNumero,
      },
    });
    return { success: true };
  } catch (error) {
    console.error('❌ Error en solicitarCuentaCliente:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 2. Cliente confirma el pago -> Push al Mozo y al Dueño/Supervisor
 */
// export const realizarPagoCliente = async ({
//   pedidoId,
//   mesaId,
//   mesaNumero,
//   propinaPorcentaje = 0,
//   clienteNombre = 'Cliente'
// }) => {
//   try {
//     if (!pedidoId) throw new Error('Falta el ID del pedido');

//     const { data: pedido, error: getError } = await supabase
//       .from('pedidos')
//       .select('*, pedido_items(*, productos(*))')
//       .eq('id', pedidoId)
//       .single();

//     if (getError) throw getError;

//     const round2 = (num) => Math.round((Number(num || 0) + Number.EPSILON) * 100) / 100;

//     const subtotal = round2(pedido.total || 0);
//     const descuentoPorcentaje = round2(pedido.descuento_porcentaje || 0);
//     const descuentoMonto = round2(subtotal * (descuentoPorcentaje / 100));
//     const subtotalConDescuento = round2(Math.max(0, subtotal - descuentoMonto));
//     const propinaMonto = round2(subtotalConDescuento * (parseFloat(propinaPorcentaje || 0) / 100));
//     const totalFinal = round2(subtotalConDescuento + propinaMonto);

//     const { error: updateError } = await supabase
//       .from('pedidos')
//       .update({
//         estado: 'pago_solicitado',
//         propina: Math.round(parseFloat(propinaPorcentaje || 0)),
//         total_final: Math.round(totalFinal),
//       })
//       .eq('id', pedidoId);

//     if (updateError) throw updateError;

//     // Push a Mozo, Dueño y Supervisor
//     await enviarNotificacionPushAsync({
//       destinatarios: ['mozo', 'admin', 'supervisor', 'dueno'],
//       title: `💳 Pago Confirmado por Cliente - Mesa #${mesaNumero}`,
//       body: `${clienteNombre} abonó $${totalFinal.toLocaleString('es-AR', { minimumFractionDigits: 2 })} con ${propinaPorcentaje}% de propina. Esperando aprobación.`,
//       data: {
//         type: 'pago_solicitado',
//         pedidoId,
//         mesaId,
//         mesaNumero,
//         totalFinal,
//         propinaPorcentaje,
//       },
//     });

//     return {
//       success: true,
//       desglose: {
//         subtotal,
//         descuentoPorcentaje,
//         descuentoMonto,
//         subtotalConDescuento,
//         propinaPorcentaje,
//         propinaMonto,
//         totalFinal,
//       },
//     };
//   } catch (error) {
//     console.error('❌ Error en realizarPagoCliente:', error);
//     return { success: false, error: error.message };
//   }
// };
export const realizarPagoCliente = async ({
  pedidoId,
  mesaId,
  mesaNumero,
  propinaPorcentaje = 0,
  clienteNombre = 'Cliente'
}) => {
  // 👇 Notificación PRIMERO, sin depender de nada más
  enviarNotificacionPushAsync({
    destinatarios: ['mozo'],
    title: `💳 Pago Confirmado por Cliente - Mesa #${mesaNumero}`,
    body: `${clienteNombre} abonó con ${propinaPorcentaje}% de propina. Esperando aprobación.`,
    data: {
      type: 'pago_solicitado',
      pedidoId,
      mesaId,
      mesaNumero,
      propinaPorcentaje,
    },
  }).catch(e => console.warn('⚠️ Error notificando pago al mozo:', e));

  try {
    if (!pedidoId) throw new Error('Falta el ID del pedido');

    const { data: pedido, error: getError } = await supabase
      .from('pedidos')
      .select('*, pedido_items(*, productos(*))')
      .eq('id', pedidoId)
      .single();

    if (getError) throw getError;

    const round2 = (num) => Math.round((Number(num || 0) + Number.EPSILON) * 100) / 100;

    const subtotal = round2(pedido.total || 0);
    const descuentoPorcentaje = round2(pedido.descuento_porcentaje || 0);
    const descuentoMonto = round2(subtotal * (descuentoPorcentaje / 100));
    const subtotalConDescuento = round2(Math.max(0, subtotal - descuentoMonto));
    const propinaMonto = round2(subtotalConDescuento * (parseFloat(propinaPorcentaje || 0) / 100));
    const totalFinal = round2(subtotalConDescuento + propinaMonto);

    const { error: updateError } = await supabase
      .from('pedidos')
      .update({
        estado: 'pago_solicitado',
        propina: Math.round(parseFloat(propinaPorcentaje || 0)),
        total_final: Math.round(totalFinal),
      })
      .eq('id', pedidoId);

    if (updateError) throw updateError;

    return {
      success: true,
      desglose: {
        subtotal,
        descuentoPorcentaje,
        descuentoMonto,
        subtotalConDescuento,
        propinaPorcentaje,
        propinaMonto,
        totalFinal,
      },
    };
  } catch (error) {
    console.error('❌ Error en realizarPagoCliente:', error);
    return { success: false, error: error.message };
  }
};
/**
 * 3. Mozo confirma el recibo de pago -> Push al Mozo, Dueño/Supervisor y Cliente
 */
export const confirmarCobroMozo = async ({
  pedidoId,
  mesaId,
  mesaNumero,
  clienteId,
  mozoNombre = 'Mozo'
}) => {
  try {
    if (!mesaId) throw new Error('Falta el ID de la mesa');

    const { data: mesa } = await supabase
      .from('mesas')
      .select('*, cliente:cliente_asignado_id(id, nombre, apellido, push_token)')
      .eq('id', mesaId)
      .maybeSingle();

    const { data: pedido } = await supabase
      .from('pedidos')
      .select('*')
      .eq('id', pedidoId)
      .maybeSingle();

    const idClienteFinal = clienteId || mesa?.cliente_asignado_id || pedido?.cliente_registrado_id;
    const totalCobrado = parseFloat(pedido?.total_final || pedido?.total || 0);
    const propinaPorc = parseFloat(pedido?.propina || 0);

    const { error: pedidosError } = await supabase
      .from('pedidos')
      .update({ estado: 'pagado' })
      .eq('id', pedidoId);

    if (pedidosError) console.warn('Advertencia al actualizar pedido:', pedidosError.message);

    const { data: pedidosPendientes } = await supabase
      .from('pedidos')
      .select('id')
      .eq('mesa_id', mesaId)
      .neq('estado', 'pagado')
      .neq('estado', 'cancelado');

    const quedanPedidos = pedidosPendientes && pedidosPendientes.length > 0;
    let mesaLiberada = false;

    if (!quedanPedidos) {
      if (mesa?.lista_espera_id) {
        await supabase
          .from('lista_espera')
          .update({ estado: 'cancelado' })
          .eq('id', mesa.lista_espera_id);
      }

      const { error: mesaError } = await supabase
        .from('mesas')
        .update({
          estado: 'libre',
          cliente_asignado_id: null,
          lista_espera_id: null,
          comensales_asignados: null,
          hora_asignacion: null,
        })
        .eq('id', mesaId);

      if (mesaError) throw mesaError;
      mesaLiberada = true;
    }

    // Notificaciones en paralelo (Cliente + Mozo/Dueño/Supervisor) sin bloqueo cruzado
    const textoMozo = mozoNombre && mozoNombre !== 'Mozo' ? `El mozo ${mozoNombre}` : 'El mozo';
    const propinaTexto = propinaPorc > 0 ? ` (Propina: ${propinaPorc}%)` : '';

    const promesasNotificacion = [
      enviarNotificacionPushAsync({
        destinatarios: ['mozo', 'admin'],
        title: `💰 ¡Recibo de Pago Confirmado! - Mesa #${mesaNumero}`,
        body: mesaLiberada
          ? `${textoMozo} confirmó el recibo del pago de la Mesa #${mesaNumero} por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}${propinaTexto}. La mesa fue liberada.`
          : `${textoMozo} confirmó el recibo del pago parcial de la Mesa #${mesaNumero} por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}${propinaTexto}.`,
        data: {
          type: 'pago_acreditado_admin',
          mesaId,
          mesaNumero,
          totalCobrado,
          propinaPorc,
          mozoNombre,
        },
      }),
    ];

    if (idClienteFinal) {
      promesasNotificacion.push(
        enviarNotificacionPushAsync({
          targetUserIds: [idClienteFinal],
          title: mesaLiberada ? '✅ ¡Pago Confirmado!' : '✅ ¡Pago Aprobado!',
          body: mesaLiberada
            ? 'Tu pago fue confirmado con éxito. La mesa fue liberada. ¡Vuelva pronto!'
            : `Tu pago por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })} fue aprobado.`,
          data: {
            type: 'pago_confirmado',
            mesaId,
            mesaNumero,
          },
        })
      );
    }

    try {
      await Promise.allSettled(promesasNotificacion);
    } catch (notifErr) {
      console.warn('⚠️ Advertencia enviando notificaciones de cobro:', notifErr?.message || notifErr);
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error en confirmarCobroMozo:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Rechazo del pago por el Mozo
 */
export const rechazarPagoMozo = async ({
  pedidoId,
  clienteId,
  mesaNumero,
  motivo = 'Pago no verificado'
}) => {
  try {
    if (!pedidoId) throw new Error('Falta el ID del pedido');

    // 0. Obtener mesa_id del pedido
    const { data: pedidoData, error: pedidoError } = await supabase
      .from('pedidos')
      .select('mesa_id')
      .eq('id', pedidoId)
      .single();

    if (pedidoError) throw pedidoError;

    // 1. Revertir estado de ESTE pedido a 'recibido'
    const { error } = await supabase
      .from('pedidos')
      .update({ estado: 'recibido' })
      .eq('id', pedidoId);

    if (error) throw error;

    // 2. Notificar al cliente
    if (clienteId) {
      await enviarNotificacionPushAsync({
        targetUserIds: [clienteId],
        title: 'Pago Rechazado',
        body: `El mozo rechazó el pago de la Mesa #${mesaNumero || '?'}: ${motivo}. Por favor consultá con el mozo.`,
        data: {
          type: 'pago_rechazado',
          pedidoId,
          mesaNumero,
          motivo,
        },
      });
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error en rechazarPagoMozo:', error);
    return { success: false, error: error.message };
  }
};

export const pagoService = {
  solicitarCuentaCliente,
  confirmarCobroMozo,
  rechazarPagoMozo,
};
