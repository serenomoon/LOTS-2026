import { supabase } from "../../lib/supabase";
import { supabaseAdmin } from "../../lib/supabaseAdmin";
import { subirFotoEmpleadoDB } from "../infra/storageService";
import { enviarNotificacionDirecta } from "../notificaciones/notificacionService";


/**
 * 👥 usuarioGestionService.js — Servicio de Gestión de Empleados, Aprobaciones y Lista de Espera
 */

export const registrarEmpleado = async (employeeData) => {
  try {
    const {
      email,
      password,
      nombre,
      apellido,
      dni,
      cuil,
      rol,
      fotoUri,
    } = employeeData;

    if (!email || !password || !nombre || !apellido || !dni || !cuil || !rol || !fotoUri) {
      throw new Error("Todos los campos son obligatorios");
    }

    if (password.length < 6) {
      throw new Error("La contraseña debe tener al menos 6 caracteres");
    }

    const validRoles = ["cocinero", "bartender", "mozo", "metre"];

    if (!validRoles.includes(rol)) {
      throw new Error("El rol seleccionado no es válido");
    }

    const photoResult = await subirFotoEmpleadoDB(fotoUri, dni);

    if (!photoResult.ok) {
      throw new Error(photoResult.error || "Error al subir la foto del empleado");
    }

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      throw authError;
    }

    const userId = authData.user?.id;

    const { error: profileError } = await supabase.from("perfiles").insert({
      id: userId,
      nombre: nombre,
      apellido: apellido,
      dni: dni,
      cuil: cuil,
      email: email,
      foto_url: photoResult.url,
      rol: rol,
      estado: "aprobado",
    });

    if (profileError) {
      throw profileError;
    }

    return {
      ok: true,
      data: {
        id: userId,
        email,
        nombre: nombre,
        apellido: apellido,
        rol: rol
      },
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const obtenerClientesPendientes = async () => {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('rol', 'cliente')
      .eq('estado', 'pendiente')
      .not('dni', 'is', null)
      .not('dni', 'like', 'TMP-%');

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
      console.log('Intentando enviar email a:', cliente.email, 'Tipo:', tipoEmail);
      const { data: edgeData, error: edgeError } = await supabase.functions.invoke('send-email', {
        body: {
          email: cliente.email,
          nombre: cliente.nombre || 'Cliente',
          tipo: tipoEmail
        }
      });
      
      if (edgeError) {
        console.error('Error al enviar email (Edge Function):', edgeError);
      } else {
        console.log('Email enviado correctamente:', edgeData);
      }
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

    // 👇 
    const { data: enMesa } = await supabase
      .from('mesas')
      .select('numero')
      .eq('cliente_asignado_id', clienteId)
      .maybeSingle();
    if (enMesa) {
      return {
        ok: false,
        error: `Este cliente ya se encuentra ocupando la mesa #${enMesa.numero}.`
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

