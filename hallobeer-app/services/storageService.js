import { supabase } from '../lib/supabase';

export const uploadEmployeePhoto = async (uri, dni) => {
  try {
    const fileName = `${dni}_${Date.now()}.jpg`;

    const response = await fetch(uri);
    const fileBuffer = await response.arrayBuffer();

    const { data, error } = await supabase.storage
      .from('empleados')
      .upload(fileName, fileBuffer, {
        contentType: 'image/jpeg',
      });

    if (error) {
      throw error;
    }

    const { data: urlData } = supabase.storage
      .from('empleados')
      .getPublicUrl(fileName);

    return { ok: true, url: urlData.publicUrl };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};