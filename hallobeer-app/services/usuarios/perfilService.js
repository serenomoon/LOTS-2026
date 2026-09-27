import { supabase } from "@/lib/supabase";
import { registrarNotificacionesPushAsync } from "../infra/pushService";

/**
 * 👤 perfilService.js — Gestión de Perfiles, Roles y Sesión Base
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

export const actualizarPushTokenPerfil = async (userId, pushToken) => {
  return await registrarNotificacionesPushAsync(userId);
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
