import { supabase } from "@/lib/supabase";
import { subirFotoEmpleadoDB } from "../infra/storageService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { enviarNotificacion } from "../infra/pushService";
import { makeRedirectUri } from 'expo-auth-session';
import * as QueryParams from 'expo-auth-session/build/QueryParams';
import * as WebBrowser from 'expo-web-browser';

export const CLIENT_REGISTRATION_IN_PROGRESS = "client_registration_in_progress";

/**
 * 🔐 authService.js — Servicio de Autenticación, Registros (Normal, Express, Anónimo) y Perfil
 */

/**
 * 🆔 Generar DNI temporal único
 */
export const generarDniTemporal = () => 'TMP-' + Date.now().toString().slice(-5);

/**
 * 🎭 Determinar rol y datos iniciales según email
 */
export const determinarRolPorEmail = (email = '') => {
  const mailClean = (email || '').toLowerCase().trim();
  if (mailClean.includes('dueno') || mailClean.includes('dueño')) {
    return { rol: 'admin', nombre: 'Admin', apellido: 'Principal', estado: 'aprobado' };
  }
  if (mailClean.includes('supervisor')) {
    return { rol: 'admin', nombre: 'Supervisor', apellido: 'General', estado: 'aprobado' };
  }
  if (mailClean.includes('cocinero')) {
    return { rol: 'cocinero', nombre: 'Cocinero', apellido: 'Jefe', estado: 'aprobado' };
  }
  if (mailClean.includes('bartender')) {
    return { rol: 'bartender', nombre: 'Bartender', apellido: 'Principal', estado: 'aprobado' };
  }
  if (mailClean.includes('mozo')) {
    return { rol: 'mozo', nombre: 'Mozo', apellido: 'Principal', estado: 'aprobado' };
  }
  if (mailClean.includes('metre')) {
    return { rol: 'metre', nombre: 'Metre', apellido: 'Principal', estado: 'aprobado' };
  }
  return { rol: 'cliente', nombre: mailClean.split('@')[0] || 'Usuario', apellido: '', estado: 'pendiente' };
};

/**
 * 👤 Obtener o crear perfil del usuario desde Supabase
 */
export const obtenerOCrearPerfilDB = async (supabaseUser) => {
  if (!supabaseUser?.id) return null;

  try {
    let response = await supabase
      .from('perfiles')
      .select('nombre, apellido, dni, cuil, foto_url, rol, estado')
      .eq('id', supabaseUser.id)
      .maybeSingle();

    if (response.error && response.error.code === 'PGRST303') {
      await new Promise(resolve => setTimeout(resolve, 1500));
      response = await supabase
        .from('perfiles')
        .select('nombre, apellido, dni, cuil, foto_url, rol, estado')
        .eq('id', supabaseUser.id)
        .maybeSingle();
    }

    const { data: perfil } = response;

    if (perfil) {
      return {
        id: supabaseUser.id,
        email: supabaseUser.email,
        nombre: perfil.nombre || supabaseUser.email?.split('@')[0] || 'Usuario',
        apellido: perfil.apellido || '',
        dni: perfil.dni || '00000000',
        cuil: perfil.cuil || null,
        foto_url: perfil.foto_url || '',
        rol: perfil.rol || 'cliente',
        estado: perfil.estado || 'activo'
      };
    }

    const metadata = supabaseUser.user_metadata || {};
    const email = supabaseUser.email || '';
    const fullName = metadata.full_name || metadata.name || '';
    const roleInfo = determinarRolPorEmail(email);

    let nombre = roleInfo.nombre;
    let apellido = roleInfo.apellido;

    if (fullName) {
      const nameParts = fullName.trim().split(' ');
      nombre = nameParts[0];
      apellido = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
    }

    const foto_url = metadata.avatar_url || metadata.picture || '';

    if (supabaseUser.app_metadata?.provider === 'google') {
      return {
        id: supabaseUser.id,
        email: supabaseUser.email,
        nombre,
        apellido,
        dni: null,
        cuil: null,
        foto_url,
        rol: roleInfo.rol,
        estado: roleInfo.estado,
      };
    }

    const tempDni = generarDniTemporal();

    const { data: nuevoPerfil, error: createError } = await supabase
      .from('perfiles')
      .insert({
        id: supabaseUser.id,
        nombre,
        apellido,
        dni: tempDni,
        foto_url,
        rol: roleInfo.rol,
        estado: roleInfo.estado,
        email
      })
      .select()
      .single();

    if (createError) {
      if (createError.code === '23505') {
        const { data: perfilRecuperado } = await supabase
          .from('perfiles')
          .select('nombre, apellido, dni, cuil, foto_url, rol, estado')
          .eq('id', supabaseUser.id)
          .single();

        if (perfilRecuperado) {
          return {
            id: supabaseUser.id,
            email: supabaseUser.email,
            nombre: perfilRecuperado.nombre || nombre,
            apellido: perfilRecuperado.apellido || apellido,
            dni: perfilRecuperado.dni || '',
            cuil: perfilRecuperado.cuil || '',
            foto_url: perfilRecuperado.foto_url || foto_url,
            rol: perfilRecuperado.rol || roleInfo.rol,
            estado: perfilRecuperado.estado || roleInfo.estado,
          };
        }
      }
      return {
        id: supabaseUser.id,
        email: supabaseUser.email,
        nombre,
        apellido,
        dni: '00000000',
        cuil: null,
        foto_url,
        rol: roleInfo.rol,
        estado: roleInfo.estado
      };
    }

    return {
      id: supabaseUser.id,
      email: supabaseUser.email,
      nombre: nuevoPerfil.nombre,
      apellido: nuevoPerfil.apellido,
      dni: nuevoPerfil.dni,
      cuil: nuevoPerfil.cuil,
      foto_url: nuevoPerfil.foto_url,
      rol: nuevoPerfil.rol,
      estado: nuevoPerfil.estado
    };
  } catch (error) {
    console.error('Error al obtener/crear perfil en BD:', error);
    return null;
  }
};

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
      ok: true, data: {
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
    const autoPassword = `Temp${dni.slice(-4)}${firstName.slice(0,2).toUpperCase()}`;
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

export const registrarClienteAnonimo = async (clientData) => {
  try {
    const {
      nombre,
      photoUri,
      keepSession = true,
    } = clientData;

    if (!nombre) throw new Error("El nombre es requerido");
    if (!photoUri) throw new Error("La foto es requerida");

    const tempId = Date.now();
    const emailTemp = `anon_${tempId}@anon.local`;
    const autoPassword = `Anon${tempId}`;

    await AsyncStorage.setItem("client_registration_in_progress", "true");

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

    if (profileError) {
      throw profileError;
    }

    if (!keepSession) {
      await supabase.auth.signOut();
    }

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
    return { 
      ok: false, 
      error: error.message || "Error al registrar cliente anónimo" 
    };
  } finally {
    await AsyncStorage.removeItem("client_registration_in_progress");
  }
};

import { registrarNotificacionesPushAsync } from '../infra/pushService';

export const actualizarPushTokenPerfil = async (userId, pushToken) => {
  return await registrarNotificacionesPushAsync(userId);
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

export const iniciarSesionConGoogle = async () => {
  try {
    const redirectTo = makeRedirectUri({
      scheme: 'hallobeer',
      path: 'login'
    });
    console.log("URI generada:", redirectTo);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });

    if (error) throw error;
    if (!data?.url) throw new Error("No se obtuvo URL de autenticación");

    const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    console.log("WebBrowser resultado:", JSON.stringify(res));

    let sessionUser = null;

    if (res.type === 'success' && res.url) {
      const { url } = res;
      let { params, errorCode } = QueryParams.getQueryParams(url);

      // Extraer parámetros manualmente si vienen en el hash (#access_token=...&refresh_token=...)
      if ((!params || (!params.code && !params.access_token)) && url.includes('#')) {
        const hashString = url.split('#')[1] || '';
        const parsedHashParams = {};
        hashString.split('&').forEach(pair => {
          const [key, val] = pair.split('=');
          if (key && val) {
            parsedHashParams[decodeURIComponent(key)] = decodeURIComponent(val);
          }
        });
        params = { ...params, ...parsedHashParams };
      }

      console.log("Parámetros extraídos:", { hasCode: !!params?.code, hasToken: !!params?.access_token });

      if (errorCode) throw new Error(errorCode);
      const { access_token, refresh_token, code } = params || {};

      if (code) {
        // Flujo PKCE (Supabase v2 por defecto)
        const { data: sData, error: sErr } = await supabase.auth.exchangeCodeForSession(code);
        if (sErr) throw sErr;
        sessionUser = sData.user;
      } else if (access_token) {
        // Flujo Implícito
        const { data: sData, error: sErr } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        if (sErr) throw sErr;
        sessionUser = sData.user;
      }
    }

    if (!sessionUser) {
      // Si el navegador se cerró por el Deep Link en Android, verificamos si Supabase ya guardó la sesión
      const { data: currentSession } = await supabase.auth.getSession();
      if (currentSession?.session?.user) {
        sessionUser = currentSession.session.user;
      }
    }

    if (!sessionUser) {
      return { ok: false, error: "Inicio de sesión cancelado" };
    }

    // === ACÁ ESTÁ LA MAGIA ===
    const user = sessionUser;
    console.log("Usuario autenticado en Supabase:", user.id, user.email);

    const { data: perfil, error: perfilError } = await supabase.from('perfiles').select('*').eq('id', user.id).maybeSingle();
    if (perfilError) console.error("Error consultando perfil:", perfilError.message);

    let necesitaCompletar = false;

    if (!perfil) {
      // Usuario 100% nuevo
      const metadata = user.user_metadata || {};
      const fullName = metadata.full_name || metadata.name || 'Usuario Google';
      const nameParts = fullName.trim().split(' ');
      const nombreGoogle = nameParts[0];
      const apellidoGoogle = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
      const roleInfo = determinarRolPorEmail(user.email);

      const { error: insertErr } = await supabase.from('perfiles').insert({
        id: user.id,
        nombre: nombreGoogle,
        apellido: apellidoGoogle,
        email: user.email,
        rol: roleInfo.rol,
        estado: roleInfo.estado,
        dni: generarDniTemporal(),
        foto_url: metadata.avatar_url || metadata.picture || 'https://ui-avatars.com/api/?name=' + nombreGoogle,
      });

      if (insertErr) {
        console.error("Error al insertar perfil inicial Google:", insertErr.message);
        throw new Error("No se pudo crear el perfil inicial: " + insertErr.message);
      }
      necesitaCompletar = true;
    } else if (!perfil.dni || !perfil.cuil || perfil.dni.startsWith('TMP-')) {
      // Usuario que ya existía pero no completó DNI/CUIL
      necesitaCompletar = true;
    }

    const estadoFinal = perfil ? perfil.estado : 'pendiente';
    const rolFinal = perfil ? perfil.rol : 'cliente';
    console.log("Resultado final perfil:", { necesitaCompletar, estadoFinal, rolFinal, userId: user.id });

    return { ok: true, necesitaCompletar, userId: user.id, estado: estadoFinal, rol: rolFinal };
  } catch (error) {
    console.error("Error Google Login:", error);
    return { ok: false, error: error.message };
  }
};

export const completarPerfilGoogleDB = async (userId, datos) => {
  try {
    // Subimos la foto usando la función existente
    const photoResult = await subirFotoEmpleadoDB(datos.fotoUri, datos.dni);
    if (!photoResult.ok) throw new Error(photoResult.error || "Error al subir foto");
    
    const updateData = {
      dni: datos.dni,
      cuil: datos.cuil,
      foto_url: photoResult.url,
      estado: 'pendiente'
    };
    
    if (datos.apellido) {
      updateData.apellido = datos.apellido;
    }

    const { data: perfilActualizado, error } = await supabase
      .from('perfiles')
      .update(updateData)
      .eq('id', userId)
      .select('nombre, apellido')
      .single();
    
    if (error) throw error;
    
    if (perfilActualizado) {
      await enviarNotificacion({
        destinatarios: ["admin"],
        titulo: "Nueva Solicitud de Registro",
        mensaje: `${perfilActualizado.nombre} ${perfilActualizado.apellido || ''} quiere registrarse (Vía Google).`,
      });
    }

    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const obtenerPerfilNecesitaApellidoDB = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('apellido')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return { ok: true, needsApellido: Boolean(data && !data.apellido) };
  } catch (error) {
    console.error('Error al verificar apellido de perfil:', error);
    return { ok: false, needsApellido: false };
  }
};

export const cerrarSesionAuthDB = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { ok: true };
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    return { ok: false, error: error.message };
  }
};
