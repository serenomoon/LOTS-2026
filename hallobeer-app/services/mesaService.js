import { supabase } from '../lib/supabase';
import { uploadMesaPhoto } from './storageService';

export const mesaService = {
  // Obtener todas las mesas
  async getAll() {
    try {
      const { data, error } = await supabase
        .from('mesas')
        .select('*')
        .order('numero', { ascending: true });

      if (error) throw error;
      return { ok: true, data: data || [] };
    } catch (error) {
      console.error('Error obteniendo mesas:', error);
      return { ok: false, error: error.message };
    }
  },

  // Obtener mesas libres
  async getLibres() {
    try {
      const { data, error } = await supabase
        .from('mesas')
        .select('*')
        .eq('estado', 'libre')
        .order('numero', { ascending: true });

      if (error) throw error;
      return { ok: true, data: data || [] };
    } catch (error) {
      console.error('Error obteniendo mesas libres:', error);
      return { ok: false, error: error.message };
    }
  },

  // Verificar si existe una mesa por número
  async checkExists(numero) {
    try {
      const { data, error } = await supabase
        .from('mesas')
        .select('id')
        .eq('numero', numero)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return { ok: true, exists: !!data };
    } catch (error) {
      console.error('Error verificando mesa:', error);
      return { ok: false, error: error.message };
    }
  },

  // Generar código QR (simple por ahora)
  generateQRCode(numero) {
    return `MESA-${numero}-${Date.now()}`;
  },

  // Crear una nueva mesa
  async create(mesaData) {
    try {
      const { numero, capacidad, tipo, fotoUri } = mesaData;

      if (!numero) throw new Error('El número de mesa es obligatorio');
      if (!capacidad || parseInt(capacidad) <= 0) {
        throw new Error('La capacidad debe ser mayor a 0');
      }

      const existCheck = await this.checkExists(parseInt(numero));
      if (!existCheck.ok) throw new Error(existCheck.error);
      if (existCheck.exists) {
        throw new Error(`Ya existe una mesa con el número ${numero}`);
      }

      let fotoUrl = null;

      if (fotoUri) {
        const uploadResult = await uploadMesaPhoto(fotoUri, numero);
        if (!uploadResult.ok) {
          throw new Error(uploadResult.error || 'Error al subir la foto');
        }
        fotoUrl = uploadResult.url;
      }

      // Generar código QR
      const codigoQR = this.generateQRCode(numero);

      const { data, error } = await supabase
        .from('mesas')
        .insert({
          numero: parseInt(numero),
          capacidad: parseInt(capacidad),
          tipo: tipo,
          estado: 'libre',  // 👈 Estado inicial
          codigo_qr: codigoQR,  // 👈 Obligatorio
          foto: fotoUrl,  // 👈 Campo extra que tienes en tu tabla? Si no, quitarlo
        })
        .select()
        .single();

      if (error) throw error;

      return { ok: true, data };
    } catch (error) {
      console.error('Error creando mesa:', error);
      return { ok: false, error: error.message };
    }
  },

  // Cambiar estado de la mesa (libre/ocupada)
  async cambiarEstado(id, nuevoEstado) {
    try {
      const { data, error } = await supabase
        .from('mesas')
        .update({ 
          estado: nuevoEstado
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { ok: true, data };
    } catch (error) {
      console.error('Error cambiando estado:', error);
      return { ok: false, error: error.message };
    }
  },

  // Obtener una mesa por ID
  async getById(id) {
    try {
      const { data, error } = await supabase
        .from('mesas')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { ok: true, data };
    } catch (error) {
      console.error('Error obteniendo mesa:', error);
      return { ok: false, error: error.message };
    }
  },

  // Eliminar una mesa
  async delete(id) {
    try {
      const { error } = await supabase
        .from('mesas')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { ok: true };
    } catch (error) {
      console.error('Error eliminando mesa:', error);
      return { ok: false, error: error.message };
    }
  },

  // Actualizar foto de una mesa
  async updatePhoto(id, fotoUri, numero) {
    try {
      const uploadResult = await uploadMesaPhoto(fotoUri, numero);
      if (!uploadResult.ok) {
        throw new Error(uploadResult.error || 'Error al subir la foto');
      }

      const { data, error } = await supabase
        .from('mesas')
        .update({ foto: uploadResult.url })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { ok: true, data };
    } catch (error) {
      console.error('Error actualizando foto:', error);
      return { ok: false, error: error.message };
    }
  }
};