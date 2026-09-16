// services/usuarios/perfilService.js
// Servicio desacoplado para operaciones sobre la tabla perfiles de Supabase.

import { supabase } from '../../lib/supabase';

export const actualizarPushTokenPerfil = async (userId, pushToken) => {
  const { error } = await supabase
    .from('perfiles')
    .update({ push_token: pushToken })
    .eq('id', userId);
    
  if (error) {
    console.error('Error al actualizar push token del perfil:', error.message);
    throw error;
  }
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
