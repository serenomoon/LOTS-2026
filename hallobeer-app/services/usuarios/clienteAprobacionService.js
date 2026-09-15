import { supabase } from "../../lib/supabase";
import { enviarNotificacionDirecta } from "../notificaciones/notificacionService";

/**
 * 👤 clienteAprobacionService.js — Servicio de Aprobación y Moderación de Clientes
 */

export const obtenerClientesPendientes = async () => {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('rol', 'cliente')
      .eq('estado', 'pendiente');

    if (error) throw error;

    return { ok: true, data };

  } catch (error) {
    return { ok: false, error: error.message };
  }
};

const actualizarEstadoYNotificarCliente = async ({ clienteId, nuevoEstado, tituloPush, mensajePushBuilder, tipoEmail }) => {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .update({ estado: nuevoEstado })
      .eq('id', clienteId)
      .select();

    if (error) throw error;

    const cliente = data[0];

    if (cliente?.push_token && mensajePushBuilder) {
      await enviarNotificacionDirecta(
        cliente.push_token,
        tituloPush,
        mensajePushBuilder(cliente.nombre || 'Cliente')
      );
    }

    if (cliente?.email) {
      await supabase.functions.invoke('send-email', {
        body: {
          email: cliente.email,
          nombre: cliente.nombre || 'Cliente',
          tipo: tipoEmail
        }
      });
    }

    return { ok: true, data };

  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const aprobarCliente = (clienteId) =>
  actualizarEstadoYNotificarCliente({
    clienteId,
    nuevoEstado: 'aprobado',
    tituloPush: '¡Cuenta Aprobada!',
    mensajePushBuilder: (nombre) => `Hola ${nombre}, tu cuenta en HalloBeer ha sido aprobada. ¡Ya podés ingresar!`,
    tipoEmail: 'aprobado',
  });

export const rechazarCliente = (clienteId) =>
  actualizarEstadoYNotificarCliente({
    clienteId,
    nuevoEstado: 'rechazado',
    tituloPush: 'Solicitud de Registro Rechazada',
    mensajePushBuilder: (nombre) => `Hola ${nombre}, lamentamos informarte que tu solicitud de registro en HalloBeer ha sido rechazada.`,
    tipoEmail: 'rechazado',
  });

export const agregarClienteAListaEspera = async (clienteId, comensales = 1) => {
  try {
    const { data: cliente, error: clienteError } = await supabase
      .from('perfiles')
      .select('id, nombre, apellido, estado')
      .eq('id', clienteId)
      .single();

    if (clienteError) {
      throw clienteError;
    }
    
    if (!cliente) throw new Error("Cliente no encontrado");

    const { data: enEspera } = await supabase
      .from('lista_espera')
      .select('id')
      .eq('cliente_registrado_id', clienteId)
      .eq('estado', 'esperando')
      .maybeSingle();

    if (enEspera) {
      return { 
        ok: false, 
        error: "El cliente ya está en la lista de espera" 
      };
    }

    const { data, error } = await supabase
      .from('lista_espera')
      .insert({
        cliente_registrado_id: clienteId,
        comensales: comensales,
        estado: 'esperando',
        created_at: new Date().toISOString()
      })
      .select();

    if (error) {
      throw error;
    }

    return { ok: true, data };

  } catch (error) {
    console.error('❌ Error al agregar a lista de espera:', error);
    return { ok: false, error: error.message };
  }
};
