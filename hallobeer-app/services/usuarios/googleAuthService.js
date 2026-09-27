import { supabase } from "@/lib/supabase";
import { makeRedirectUri } from 'expo-auth-session';
import * as QueryParams from 'expo-auth-session/build/QueryParams';
import * as WebBrowser from 'expo-web-browser';
import { subirFotoEmpleadoDB } from "../infra/storageService";
import { enviarNotificacion } from "../infra/pushService";
import { determinarRolPorEmail, generarDniTemporal } from "./perfilService";

/**
 * 🌐 googleAuthService.js — Autenticación con Google OAuth (Deep linking + completar perfil diferido)
 */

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
        const { data: sData, error: sErr } = await supabase.auth.exchangeCodeForSession(code);
        if (sErr) throw sErr;
        sessionUser = sData.user;
      } else if (access_token) {
        const { data: sData, error: sErr } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        if (sErr) throw sErr;
        sessionUser = sData.user;
      }
    }

    if (!sessionUser) {
      const { data: currentSession } = await supabase.auth.getSession();
      if (currentSession?.session?.user) {
        sessionUser = currentSession.session.user;
      }
    }

    if (!sessionUser) {
      return { ok: false, error: "Inicio de sesión cancelado" };
    }

    const user = sessionUser;
    console.log("Usuario autenticado en Supabase:", user.id, user.email);

    const { data: perfil, error: perfilError } = await supabase.from('perfiles').select('*').eq('id', user.id).maybeSingle();
    if (perfilError) console.error("Error consultando perfil:", perfilError.message);

    let necesitaCompletar = false;

    if (!perfil) {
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
