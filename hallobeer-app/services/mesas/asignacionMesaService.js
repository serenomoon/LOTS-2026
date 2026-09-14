import { supabase } from '../../lib/supabase';
import { enviarNotificacion } from '../notificaciones/notificacionService';
import { sendPushNotificationAsync } from '../notificaciones/pushService';

/**
 * 🪑 asignacionMesaService.js — Servicio de Asignación y Salón para HalloBeer
 */

export const asignarMesaACliente = async ({ registroId, clienteId, mesaNumero }) => {
  const { error } = await supabase
    .from('lista_espera')
    .update({
      estado: 'asignado',
      mesa_numero: mesaNumero
    })
    .eq('id', registroId);

  if (error) {
    console.error('Error al asignar mesa en Supabase:', error.message);
    return { success: false, error: error.message };
  }

  if (clienteId) {
    await sendPushNotificationAsync({
      targetUserIds: [clienteId],
      title: '🍺 ¡Tu mesa está lista!',
      body: `El Metre te asignó la Mesa #${mesaNumero}. Podés tomar asiento en el salón.`,
      data: { mesaNumero }
    });
  }

  return { success: true };
};

export const asignarClienteAMesa = async (mesaId, clienteId, listaEsperaId, comensales = 1) => {
  try {
    const [clienteResult, mesaResult] = await Promise.all([
      supabase
        .from('perfiles')
        .select('id, nombre, apellido, push_token')
        .eq('id', clienteId)
        .maybeSingle(),
      supabase
        .from('mesas')
        .select('numero')
        .eq('id', mesaId)
        .single()
    ]);

    const cliente = clienteResult?.data || null;
    const mesa = mesaResult?.data || null;

    if (!cliente) {
      console.error('❌ Cliente no encontrado con ID:', clienteId);
    }

    const { error: mesaError } = await supabase
      .from('mesas')
      .update({
        estado: 'ocupada',
        cliente_asignado_id: clienteId,
        lista_espera_id: listaEsperaId,
        comensales_asignados: comensales,
        hora_asignacion: new Date().toISOString()
      })
      .eq('id', mesaId);

    if (mesaError) throw mesaError;

    const { error: listaError } = await supabase
      .from('lista_espera')
      .update({
        estado: 'asignado',
        mesa_asignada_id: mesaId,
        hora_asignacion: new Date().toISOString()
      })
      .eq('id', listaEsperaId);

    if (listaError) throw listaError;

    if (cliente) {
      await enviarNotificacion({
        destinatarios: ["cliente"],
        titulo: "🪑 ¡Mesa Asignada!",
        mensaje: `Hola ${cliente.nombre || 'cliente'}, se te ha asignado la Mesa #${mesa?.numero || '?'}. ¡Buen provecho!`,
        data: {
          type: "mesa_asignada",
          mesaId: mesaId,
          mesaNumero: mesa?.numero || '?',
          clienteId: clienteId,
          screen: "menu",
        }
      });

      await enviarNotificacion({
        destinatarios: ["admin", "metre"],
        titulo: "🪑 Mesa Asignada",
        mensaje: `Cliente ${cliente.nombre} ${cliente.apellido || ''} asignado a la Mesa #${mesa?.numero || '?'}`,
        data: {
          type: "mesa_asignada",
          mesaId: mesaId,
          mesaNumero: mesa?.numero || '?',
          clienteId: clienteId,
        }
      });
    }

    return { ok: true };
  } catch (error) {
    console.error('❌ Error asignando cliente a mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const liberarMesa = async (mesaId) => {
  try {
    const { data: mesa, error: getError } = await supabase
      .from('mesas')
      .select('cliente_asignado_id, lista_espera_id')
      .eq('id', mesaId)
      .single();
    
    if (getError) throw getError;
    
    if (mesa?.lista_espera_id) {
      const { error: listaError } = await supabase
        .from('lista_espera')
        .update({
          estado: 'cancelado',
        })
        .eq('id', mesa.lista_espera_id);

      if (listaError) throw listaError;
    }
    
    const { error: mesaError } = await supabase
      .from('mesas')
      .update({
        estado: 'libre',
        cliente_asignado_id: null,
        lista_espera_id: null,
        comensales_asignados: null,
        hora_asignacion: null
      })
      .eq('id', mesaId);

    if (mesaError) throw mesaError;

    return { ok: true };
  } catch (error) {
    console.error('❌ Error liberando mesa:', error);
    return { ok: false, error: error.message };
  }
};
