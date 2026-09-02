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

export const uploadPlatoPhoto = async (photoUri, nombre, index) => {
    try {

        const safeName = nombre.toLowerCase().replace(/[^a-z0-9]/g, '_');
        
        const fileName = `plato_${safeName}_${index}_${Date.now()}.jpg`;

        const response = await fetch(photoUri);
        const fileBuffer = await response.arrayBuffer();

        const { data, error } = await supabase.storage
            .from('productos')
            .upload(fileName, fileBuffer, {
                contentType: 'image/jpeg',
            });

        if (error) {
            throw error;
        }

        const { data: urlData } = supabase.storage
            .from('productos')
            .getPublicUrl(fileName);

        return { ok: true, url: urlData.publicUrl };
        
    } catch (error) {
        console.error("Error subiendo foto del plato:", error);
        return { ok: false, error: error.message };
    }
};

export const uploadMesaPhoto = async (photoUri, numero) => {
    try {
        const fileName = `mesa_${numero}_${Date.now()}.jpg`;

        const response = await fetch(photoUri);
        const fileBuffer = await response.arrayBuffer();

        const { data, error } = await supabase.storage
            .from('mesas')  // 👈 Bucket para mesas
            .upload(fileName, fileBuffer, {
                contentType: 'image/jpeg',
            });

        if (error) {
            throw error;
        }

        const { data: urlData } = supabase.storage
            .from('mesas')
            .getPublicUrl(fileName);

        return { ok: true, url: urlData.publicUrl };
        
    } catch (error) {
        console.error("Error subiendo foto de la mesa:", error);
        return { ok: false, error: error.message };
    }
};