import { supabase } from '../../lib/supabase';
import { uploadMesaPhoto } from '../storage/storageService';
import { asignarMesaACliente, asignarClienteAMesa, liberarMesa } from './asignacionMesaService';

/**
 * 🪑 mesaService.js — Servicio CRUD de Mesas para HalloBeer
 */

export { asignarMesaACliente, asignarClienteAMesa, liberarMesa };

export const getAllMesas = async () => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select('*')
      .eq('activa', true)
      .order('numero', { ascending: true });

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('Error obteniendo mesas:', error);
    return { ok: false, error: error.message };
  }
};

export const getMesasLibres = async () => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select('*')
      .eq('estado', 'libre')
      .eq('activa', true)
      .order('numero', { ascending: true });

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('Error obteniendo mesas libres:', error);
    return { ok: false, error: error.message };
  }
};

export const getMesaConDetalles = async (mesaId) => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select(`
        *,
        perfiles:cliente_asignado_id (
          id,
          nombre,
          apellido,
          dni,
          foto_url
        )
      `)
      .eq('id', mesaId)
      .eq('activa', true)
      .single();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('❌ Error obteniendo mesa con detalles:', error);
    return { ok: false, error: error.message };
  }
};

export const getAllMesasConEstado = async () => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select(`
        *,
        cliente:cliente_asignado_id (
          id,
          nombre,
          apellido,
          dni,
          foto_url
        )
      `)
      .eq('activa', true)
      .order('numero', { ascending: true });

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('❌ Error obteniendo mesas con estado:', error);
    return { ok: false, error: error.message };
  }
};

export const getMesasOcupadas = async () => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select(`
        *,
        cliente:cliente_asignado_id (
          id,
          nombre,
          apellido,
          dni,
          foto_url
        )
      `)
      .eq('activa', true)
      .eq('estado', 'ocupada')
      .order('numero', { ascending: true });

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error('❌ Error obteniendo mesas ocupadas:', error);
    return { ok: false, error: error.message };
  }
};

export const estaMesaLibre = async (mesaId) => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select('estado')
      .eq('activa', true)
      .eq('id', mesaId)
      .single();

    if (error) throw error;
    return { ok: true, libre: data?.estado === 'libre' };
  } catch (error) {
    console.error('❌ Error verificando estado de mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const checkMesaExists = async (numero) => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select('id')
      .eq('numero', numero)
      .eq('activa', true)
      .maybeSingle();

    if (error) throw error;
    return { ok: true, exists: !!data };
  } catch (error) {
    console.error('Error verificando mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const generateMesaQRCode = (numero) => {
  return JSON.stringify({
    tipo: 'mesa',
    mesaNumero: numero,
    timestamp: Date.now(),
  });
};

export const createMesa = async (mesaData) => {
  try {
    const { numero, capacidad, tipo, fotoUri } = mesaData;

    if (!numero) throw new Error('El número de mesa es obligatorio');
    if (!capacidad || parseInt(capacidad) <= 0) {
      throw new Error('La capacidad debe ser mayor a 0');
    }

    const existCheck = await checkMesaExists(parseInt(numero));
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

    // 1. Crear QR inicial
    const codigoQRInicial = JSON.stringify({
      tipo: 'mesa',
      mesaNumero: parseInt(numero),
      timestamp: Date.now(),
    });

    // 2. Insertar mesa
    const { data, error } = await supabase
      .from('mesas')
      .insert({
        numero: parseInt(numero),
        capacidad: parseInt(capacidad),
        tipo: tipo,
        estado: 'libre',
        codigo_qr: codigoQRInicial,
        foto: fotoUrl,
      })
      .select()
      .single();

    if (error) throw error;

    // 3. Generar QR definitivo con el ID real de la mesa
    const codigoQR = JSON.stringify({
      tipo: 'mesa',
      mesaId: data.id,
      mesaNumero: data.numero,
    });

    // 4. Actualizar mesa con QR definitivo
    const { data: mesaActualizada, error: updateError } = await supabase
      .from('mesas')
      .update({
        codigo_qr: codigoQR,
      })
      .eq('id', data.id)
      .select()
      .single();

    if (updateError) throw updateError;

    return { ok: true, data: mesaActualizada };
  } catch (error) {
    console.error('Error creando mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const cambiarEstadoMesa = async (id, nuevoEstado) => {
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
};

export const getMesaById = async (id) => {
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
};

export const deleteMesa = async (id) => {
  try {
    const { error } = await supabase
      .from('mesas')
      .update({
        activa: false
      })
      .eq('id', id);

    if (error) throw error;
    return { ok: true };
  } catch (error) {
    console.error('Error desactivando mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const updateMesaPhoto = async (id, fotoUri, numero) => {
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
};

export const obtenerMesaAsignadaClienteDB = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from('mesa_clientes')
      .select('*, mesas(*)')
      .eq('cliente_id', clienteId)
      .maybeSingle();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error obteniendo mesa asignada:', error);
    return { ok: false, error: error.message };
  }
};

export const obtenerMesaOcupadaClienteDB = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .select('id, numero, estado, cliente_asignado_id')
      .eq('cliente_asignado_id', clienteId)
      .eq('estado', 'ocupada')
      .eq('activa', true)
      .maybeSingle();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error buscando mesa ocupada por cliente:', error);
    return { ok: false, error: error.message };
  }
};

export const obtenerMesaPorQrDataDB = async ({ mesaId, mesaNumero }) => {
  try {
    let query = supabase
      .from('mesas')
      .select('id, numero, estado, cliente_asignado_id');

    if (mesaId) {
      query = query.eq('id', mesaId);
    } else {
      query = query.eq('numero', mesaNumero).eq('activa', true);
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error obteniendo mesa por QR:', error);
    return { ok: false, error: error.message };
  }
};

export const suscribirCambiosMesasClienteDB = (userId, callback) => {
  const channel = supabase
    .channel(`mesas-cliente-${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'mesas',
      },
      (payload) => {
        if (callback) callback(payload);
      }
    )
    .subscribe((status) => {
      console.log('📡 Realtime mesas:', status);
    });

  return channel;
};

export const removerSubscripcionDB = (channel) => {
  if (channel) {
    supabase.removeChannel(channel);
  }
};

// Objeto de compatibilidad retrocompatible
export const mesaService = {
  getAll: getAllMesas,
  getLibres: getMesasLibres,
  asignarClienteAMesa,
  liberarMesa,
  getMesaConDetalles,
  getAllConEstado: getAllMesasConEstado,
  getOcupadas: getMesasOcupadas,
  estaLibre: estaMesaLibre,
  checkExists: checkMesaExists,
  generateQRCode: generateMesaQRCode,
  create: createMesa,
  cambiarEstado: cambiarEstadoMesa,
  getById: getMesaById,
  delete: deleteMesa,
  updatePhoto: updateMesaPhoto,
  obtenerMesaAsignada: obtenerMesaAsignadaClienteDB,
  obtenerMesaOcupada: obtenerMesaOcupadaClienteDB,
  obtenerMesaPorQrData: obtenerMesaPorQrDataDB,
  suscribirCambiosMesasCliente: suscribirCambiosMesasClienteDB,
};

