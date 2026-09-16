import { supabase } from '../../lib/supabase';

/**
 * 📦 storageService.js — Servicio de Almacenamiento de Archivos e Imágenes en Supabase Storage
 */

const subirImagenABucketDB = async (bucketName, fileName, photoUri) => {
  try {
    const response = await fetch(photoUri);
    const fileBuffer = await response.arrayBuffer();

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileBuffer, {
        contentType: 'image/jpeg',
      });

    if (error) {
      throw error;
    }

    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return { ok: true, url: urlData.publicUrl };
  } catch (error) {
    console.error(`Error subiendo foto al bucket '${bucketName}':`, error);
    return { ok: false, error: error.message };
  }
};

export const subirFotoEmpleadoDB = async (uri, dni) => {
  const fileName = `${dni}_${Date.now()}.jpg`;
  return subirImagenABucketDB('empleados', fileName, uri);
};

export const subirFotoPlatoDB = async (photoUri, nombre, index) => {
  const safeName = nombre.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const fileName = `plato_${safeName}_${index}_${Date.now()}.jpg`;
  return subirImagenABucketDB('productos', fileName, photoUri);
};

export const subirFotoMesaDB = async (photoUri, numero) => {
  const fileName = `mesa_${numero}_${Date.now()}.jpg`;
  return subirImagenABucketDB('mesas', fileName, photoUri);
};

