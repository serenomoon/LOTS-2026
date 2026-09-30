import { supabase } from "@/lib/supabase";
import { subirFotoEmpleadoDB } from "../infra/storageService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { enviarNotificacion } from "../infra/pushService";

export const CLIENT_REGISTRATION_IN_PROGRESS = "client_registration_in_progress";

/**
 * 📝 registroClienteService.js — Flujos de Registro de Clientes (Normal, Express y Anónimo)
 */

export const registrarCliente = async (clientData) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      dni,
      cuil,
      rol = "cliente",
      photoUri,
      keepSession = false,
    } = clientData;

    if (!email || !password || !firstName || !lastName || !dni || !cuil || !photoUri) {
      throw new Error("Todos los campos son obligatorios");
    }

    if (password.length < 6) {
      throw new Error("La contraseña debe tener al menos 6 caracteres");
    }

    await AsyncStorage.setItem(CLIENT_REGISTRATION_IN_PROGRESS, "true");

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      throw authError;
    }

    const userId = authData.user?.id;

    if (!userId || !authData.session) {
      throw new Error(
        "No se pudo iniciar la sesión. Desactiva la confirmación de email en Supabase para completar el registro."
      );
    }

    const photoResult = await subirFotoEmpleadoDB(photoUri, dni);

    if (!photoResult.ok) {
      throw new Error(photoResult.error || "Error al subir la foto del cliente");
    }

    const { error: profileError } = await supabase.from("perfiles").insert({
      id: userId,
      email: email,
      nombre: firstName,
      apellido: lastName,
      dni: dni,
      cuil: cuil,
      foto_url: photoResult.url,
      rol: "cliente",
      estado: "pendiente",
    });

    if (profileError) {
      throw profileError;
    }

    await enviarNotificacion({
      destinatarios: ["admin"],
      titulo: "Nuevo Cliente Registrado",
      mensaje: `${firstName} ${lastName} (DNI: ${dni}) está pendiente de aprobación.`,
    });

    if (!keepSession) {
      await supabase.auth.signOut();
    }

    return {
      ok: true,
      data: {
        id: userId,
        email,
        nombre: firstName,
        apellido: lastName,
        rol: "cliente"
      },
    };

  } catch (error) {
    return { ok: false, error: error.message };
  } finally {
    await AsyncStorage.removeItem(CLIENT_REGISTRATION_IN_PROGRESS);
  }
};

export const registrarClienteExpress = async (clientData) => {
  try {
    const {
      firstName,
      lastName,
      dni,
      email,
      rol = "cliente_express",
      keepSession = false,
    } = clientData;

    if (!firstName || !lastName) {
      throw new Error("Nombre y apellido son requeridos");
    }

    if (!dni) {
      throw new Error("El DNI es requerido");
    }

    const { data: existingClient, error: searchError } = await supabase
      .from('perfiles')
      .select('id, dni')
      .eq('dni', dni)
      .single();

    if (existingClient) {
      const { error: updateError } = await supabase
        .from('perfiles')
        .update({
          estado: 'aprobado',
          ultimo_acceso: new Date().toISOString()
        })
        .eq('id', existingClient.id);

      if (updateError) throw updateError;

      return {
        ok: true,
        data: {
          id: existingClient.id,
          nombre: firstName,
          apellido: lastName,
          dni: dni,
          existe: true
        },
        message: "Cliente ya existente, reactivado correctamente"
      };
    }

    const cuilGenerado = `20${dni}9`;
    const autoPassword = `Temp${dni.slice(-4)}${firstName.slice(0, 2).toUpperCase()}`;
    const emailTemp = email || `cliente_${dni}@local.temp`;

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: emailTemp,
      password: autoPassword,
    });

    if (authError) {
      throw authError;
    }

    const userId = authData.user?.id;

    if (!userId || !authData.session) {
      throw new Error(
        "No se pudo iniciar la sesión. Desactiva la confirmación de email en Supabase para completar el registro."
      );
    }

    const { error: profileError } = await supabase.from("perfiles").insert({
      id: userId,
      nombre: firstName,
      apellido: lastName,
      dni: dni,
      cuil: cuilGenerado,
      foto_url: null,
      rol: "cliente",
      estado: "aprobado",
    });

    if (profileError) {
      throw profileError;
    }

    if (!keepSession) {
      await supabase.auth.signOut();
    }

    await enviarNotificacion({
      destinatarios: ["admin"],
      titulo: "Nuevo Cliente Express",
      mensaje: `${firstName} ${lastName} (DNI: ${dni}) registrado por el metre.`,
    });

    return {
      ok: true,
      data: {
        id: userId,
        nombre: firstName,
        apellido: lastName,
        dni: dni,
        cuil: cuilGenerado,
        email: emailTemp,
        password: autoPassword,
        existe: false
      },
      message: "Cliente registrado exitosamente"
    };

  } catch (error) {
    console.error('❌ Error en registro express:', error);
    return {
      ok: false,
      error: error.message || "Error al registrar cliente express"
    };
  }
};

// export const registrarClienteAnonimo = async (clientData) => {
//   try {
//     const {
//       nombre,
//       photoUri,
//       keepSession = true,
//     } = clientData;

//     if (!nombre) throw new Error("El nombre es requerido");
//     if (!photoUri) throw new Error("La foto es requerida");

//     const tempId = Date.now();
//     const emailTemp = `anon_${tempId}@anon.local`;
//     const autoPassword = `Anon${tempId}`;

//     await AsyncStorage.setItem(CLIENT_REGISTRATION_IN_PROGRESS, "true");

//     const { data: authData, error: authError } = await supabase.auth.signUp({
//       email: emailTemp,
//       password: autoPassword,
//     });

//     if (authError) {
//       throw authError;
//     }

//     const userId = authData.user?.id;

//     if (!userId || !authData.session) {
//       throw new Error(
//         "No se pudo iniciar la sesión. Desactiva la confirmación de email en Supabase para completar el registro."
//       );
//     }

//     const photoResult = await subirFotoEmpleadoDB(photoUri, `anon_${tempId}`);

//     if (!photoResult.ok) {
//       throw new Error(photoResult.error || "Error al subir la foto del cliente anónimo");
//     }

//     const { error: profileError } = await supabase.from("perfiles").insert({
//       id: userId,
//       nombre: nombre,
//       apellido: "Anónimo",
//       dni: tempId.toString().slice(-8),
//       cuil: `anon_${tempId}`,
//       foto_url: photoResult.url,
//       rol: "cliente_anonimo",
//       estado: "aprobado",
//     });

//     if (profileError) {
//       throw profileError;
//     }

//     if (!keepSession) {
//       await supabase.auth.signOut();
//     }

//     return {
//       ok: true,
//       data: {
//         id: userId,
//         nombre: nombre,
//         apellido: "Anónimo",
//         rol: "cliente_anonimo",
//         email: emailTemp,
//         password: autoPassword,
//       },
//       message: "Cliente anónimo registrado exitosamente"
//     };

//   } catch (error) {
//     console.error('❌ Error en registro anónimo:', error);
//     return {
//       ok: false,
//       error: error.message || "Error al registrar cliente anónimo"
//     };
//   } finally {
//     await AsyncStorage.removeItem(CLIENT_REGISTRATION_IN_PROGRESS);
//   }
// };
export const registrarClienteAnonimo = async (clientData) => {
  try {
    const { nombre, photoUri, keepSession = true } = clientData;

    if (!nombre) throw new Error("El nombre es requerido");
    if (!photoUri) throw new Error("La foto es requerida");

    const tempId = Date.now();
    const emailTemp = `anon_${tempId}@anon.local`;
    const autoPassword = `Anon${tempId}`;

    await AsyncStorage.setItem(CLIENT_REGISTRATION_IN_PROGRESS, "true");
    console.log('🔒 Flag de registro anónimo activado');

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: emailTemp,
      password: autoPassword,
    });

    if (authError) throw authError;

    const userId = authData.user?.id;

    if (!userId || !authData.session) {
      throw new Error(
        "No se pudo iniciar la sesión. Desactiva la confirmación de email en Supabase para completar el registro."
      );
    }

    const photoResult = await subirFotoEmpleadoDB(photoUri, `anon_${tempId}`);
    if (!photoResult.ok) {
      throw new Error(photoResult.error || "Error al subir la foto del cliente anónimo");
    }

    const { error: profileError } = await supabase.from("perfiles").insert({
      id: userId,
      nombre: nombre,
      apellido: "Anónimo",
      dni: tempId.toString().slice(-8),
      cuil: `anon_${tempId}`,
      foto_url: photoResult.url,
      rol: "cliente_anonimo",
      estado: "aprobado",
    });

    if (profileError) throw profileError;

    if (!keepSession) {
      await supabase.auth.signOut();
    }

    console.log('✅ Registro anónimo completo (flag AÚN activo, lo limpia finishRegistration)');

    // ⚠️ NO limpiamos el flag acá. Lo limpia finishRegistration() en el AuthContext.
    return {
      ok: true,
      data: {
        id: userId,
        nombre: nombre,
        apellido: "Anónimo",
        rol: "cliente_anonimo",
        email: emailTemp,
        password: autoPassword,
      },
      message: "Cliente anónimo registrado exitosamente"
    };

  } catch (error) {
    console.error('❌ Error en registro anónimo:', error);
    // ✅ En caso de ERROR SÍ limpiamos el flag, para no dejar el estado colgado
    await AsyncStorage.removeItem(CLIENT_REGISTRATION_IN_PROGRESS);
    return {
      ok: false,
      error: error.message || "Error al registrar cliente anónimo"
    };
  }
  // ⚠️ ELIMINAMOS EL finally QUE LIMPIABA EL FLAG
};

export const crearPerfilAnonimoDB = async (datosAnonimo) => {
  const { data, error } = await supabase
    .from('perfiles')
    .insert(datosAnonimo)
    .select()
    .single();

  if (error) {
    console.error('Error al crear perfil anónimo en BD:', error.message);
    throw error;
  }
  return data;
};
