import { supabase } from '../../lib/supabase';
import { enviarNotificacionPushAsync, enviarNotificacion } from '../infra/pushService';

/**
 * 💳 pagoService.js — Gestión de Solicitud de Cuenta, Propinas, Pago y Confirmación de Cobro
 */

/**
 * Solicitud de la cuenta por el cliente
 */
export const solicitarCuentaCliente = async ({
  pedidoId,
  mesaId,
  mesaNumero,
  propinaPorcentaje = 0,
  clienteNombre = 'Cliente'
}) => {
  try {
    if (!pedidoId) throw new Error('Falta el ID del pedido');

    // 1. Obtener detalles del pedido actual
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

    // 2. Actualizar estado, propina y total_final en el pedido
    const { error: updateError } = await supabase
      .from('pedidos')
      .update({
        estado: 'pago_solicitado',
        propina: Math.round(parseFloat(propinaPorcentaje || 0)),
        total_final: Math.round(totalFinal),
      })
      .eq('id', pedidoId);

    if (updateError) throw updateError;

    // 3. Notificar al Mozo, Dueño y Supervisor (PDF Punto 21b & Issue #206)
    await enviarNotificacionPushAsync({
      destinatarios: ['mozo', 'admin', 'supervisor', 'dueno'],
      title: `💳 Solicitud de Pago - Mesa #${mesaNumero}`,
      body: `${clienteNombre} abonó la cuenta ($${totalFinal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}) con ${propinaPorcentaje}% de propina.`,
      data: {
        type: 'solicitud_pago',
        pedidoId,
        mesaId,
        mesaNumero,
        totalFinal,
        propinaPorcentaje,
      },
    });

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
    console.error('❌ Error en solicitarCuentaCliente:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Confirmación de cobro por el Mozo y Liberación de Mesa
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

    // 1. Obtener pedido y mesa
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

    // 2. Actualizar SOLO ESTE pedido a 'pagado'
    const { error: pedidosError } = await supabase
      .from('pedidos')
      .update({ estado: 'pagado' })
      .eq('id', pedidoId);

    if (pedidosError) console.warn('Advertencia al actualizar pedido:', pedidosError.message);

    // 3. Verificar si quedan otros pedidos activos en la mesa
    const { data: pedidosPendientes, error: pendingError } = await supabase
      .from('pedidos')
      .select('id')
      .eq('mesa_id', mesaId)
      .neq('estado', 'pagado')
      .neq('estado', 'cancelado');

    const quedanPedidos = pedidosPendientes && pedidosPendientes.length > 0;
    
    let mesaLiberada = false;

    if (!quedanPedidos) {
      // 4. Cancelar / Finalizar lista de espera si existía
      if (mesa?.lista_espera_id) {
        await supabase
          .from('lista_espera')
          .update({ estado: 'cancelado' })
          .eq('id', mesa.lista_espera_id);
      }

      // 5. Liberar mesa en Supabase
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

    // 5. Notificar al Cliente
    if (idClienteFinal) {
      await enviarNotificacionPushAsync({
        targetUserIds: [idClienteFinal],
        title: mesaLiberada ? '✅ ¡Pago Confirmado y Mesa Liberada!' : '✅ ¡Pago Confirmado!',
        body: mesaLiberada 
          ? `Tu pago por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })} fue registrado y la mesa ha sido liberada. ¡Gracias por visitar HalloBeer!`
          : `Tu pago por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })} fue registrado exitosamente.`,
        data: {
          type: 'pago_confirmado',
          mesaId,
          mesaNumero,
        },
      });
    }

    // 6. Notificar a Admin (Dueño y Supervisor)
    let adminUsers = [];
    const { data: byRole, error: roleError } = await supabase
      .from('perfiles')
      .select('id, push_token, rol')
      .in('rol', ['admin', 'supervisor', 'dueno']);

    if (!roleError && byRole) {
      adminUsers = [...byRole];
    } else {
      console.warn('⚠️ Error consultando adminUsers por rol:', roleError?.message);
    }

    // Por si hay dueños/supervisores con rol distinto pero email identificatorio:
    const { data: byEmail } = await supabase
      .from('perfiles')
      .select('id, push_token, rol')
      .or('email.ilike.%dueno%,email.ilike.%supervisor%');

    if (byEmail && byEmail.length > 0) {
      const existingIds = new Set(adminUsers.map((u) => u.id));
      byEmail.forEach((u) => {
        if (!existingIds.has(u.id)) {
          adminUsers.push(u);
        }
      });
    }

    const adminIds = (adminUsers || []).map((u) => u.id).filter(Boolean);

    if (adminIds.length > 0) {
      const textoMozo = mozoNombre && mozoNombre !== 'Mozo' ? `El mozo ${mozoNombre}` : 'El mozo';
      const propinaTexto = propinaPorc > 0 ? ` (Propina: ${propinaPorc}%)` : '';

      await enviarNotificacionPushAsync({
        targetUserIds: adminIds,
        title: `💰 ¡Pedido Cobrado con Éxito! - Mesa #${mesaNumero}`,
        body: mesaLiberada
          ? `${textoMozo} confirmó el cobro del pedido de la Mesa #${mesaNumero} por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}${propinaTexto}. La mesa fue liberada.`
          : `${textoMozo} confirmó el cobro parcial de un pedido en la Mesa #${mesaNumero} por $${totalCobrado.toLocaleString('es-AR', { minimumFractionDigits: 2 })}${propinaTexto}.`,
        data: {
          type: 'pago_acreditado_admin',
          mesaId,
          mesaNumero,
          totalCobrado,
          propinaPorc,
          mozoNombre,
        },
      });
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
