import { supabase } from '../lib/supabase';
import { enviarNotificacion } from './notificationService';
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

  async asignarClienteAMesa(mesaId, clienteId, listaEsperaId, comensales = 1) {
  try {
    console.log('📝 Asignando cliente a mesa:', { mesaId, clienteId, listaEsperaId, comensales });

    // ✅ 0. Obtener datos del cliente y la mesa para la notificación
    const [clienteResult, mesaResult] = await Promise.all([
      supabase
        .from('perfiles')
        .select('id, nombre, apellido, push_token')
        .eq('id', clienteId)
        .maybeSingle(), // ✅ Usar maybeSingle en lugar de single
      supabase
        .from('mesas')
        .select('numero')
        .eq('id', mesaId)
        .single()
    ]);

    console.log('📊 clienteResult:', clienteResult);
    console.log('📊 mesaResult:', mesaResult);

    const cliente = clienteResult?.data || null;
    const mesa = mesaResult?.data || null;

    console.log('👤 Cliente encontrado:', cliente);
    console.log('📱 Push token del cliente:', cliente?.push_token);

    // Si no se encuentra el cliente, registrar error pero continuar
    if (!cliente) {
      console.error('❌ Cliente no encontrado con ID:', clienteId);
    }

    // 1. Actualizar la mesa
    const { error: mesaError } = await supabase
      .from('mesas')
      .update({
        estado: 'ocupada',
        cliente_asignado_id: clienteId,
        lista_espera_id: listaEsperaId,
        comensales_asignados: comensales,
        hora_asignacion: new Date().toISOString()
      })
      .eq('id', mesaId);

    if (mesaError) throw mesaError;

    // 2. Actualizar la lista de espera
    const { error: listaError } = await supabase
      .from('lista_espera')
      .update({
        estado: 'asignado',
        mesa_asignada_id: mesaId,
        hora_asignacion: new Date().toISOString()
      })
      .eq('id', listaEsperaId);

    if (listaError) throw listaError;

    // ✅ 3. Enviar notificación al cliente (solo si se encontró el cliente)
    if (cliente) {
      console.log('📤 Enviando notificación al cliente...');
      
      await enviarNotificacion({
        destinatarios: ["cliente"],
        titulo: "🪑 ¡Mesa Asignada!",
        mensaje: `Hola ${cliente.nombre || 'cliente'}, se te ha asignado la Mesa #${mesa?.numero || '?'}. ¡Buen provecho!`,
        data: {
          type: "mesa_asignada",
          mesaId: mesaId,
          mesaNumero: mesa?.numero || '?',
          clienteId: clienteId,
          screen: "menu",
          // clienteEmail: cliente.email,
        }
      });

      // ✅ También notificar al admin y metre
      await enviarNotificacion({
        destinatarios: ["admin", "metre"],
        titulo: "🪑 Mesa Asignada",
        mensaje: `Cliente ${cliente.nombre} ${cliente.apellido || ''} asignado a la Mesa #${mesa?.numero || '?'}`,
        data: {
          type: "mesa_asignada",
          mesaId: mesaId,
          mesaNumero: mesa?.numero || '?',
          clienteId: clienteId,
        }
      });

      console.log(`✅ Notificaciones enviadas para cliente ${cliente.nombre}`);
    } else {
      console.warn('⚠️ No se pudo enviar notificación: cliente no encontrado');
    }

    return { ok: true };
  } catch (error) {
    console.error('❌ Error asignando cliente a mesa:', error);
    return { ok: false, error: error.message };
  }
},

  async liberarMesa(mesaId) {
    try {
      // 1. Obtener datos de la mesa
      const { data: mesa, error: getError } = await supabase
      .from('mesas')
      .select('cliente_asignado_id, lista_espera_id')
      .eq('id', mesaId)
      .single();
      
      if (getError) throw getError;
      
      // 2. Actualizar la lista de espera (si tiene)
      console.log("error aca");
      if (mesa?.lista_espera_id) {
        const { error: listaError } = await supabase
        .from('lista_espera')
        .update({
          estado: 'cancelado',
            // hora_finalizacion: new Date().toISOString()
          })
          .eq('id', mesa.lista_espera_id);

          if (listaError) throw listaError;
        }
        
      // 3. Liberar la mesa
      
      const { error: mesaError } = await supabase
      .from('mesas')
      .update({
        estado: 'libre',
        cliente_asignado_id: null,
        lista_espera_id: null,
        comensales_asignados: null,
        hora_asignacion: null
      })
      .eq('id', mesaId);
      console.log("hasta aca error aca");

      if (mesaError) throw mesaError;

      return { ok: true };
    } catch (error) {
      console.error('❌ Error liberando mesa:', error);
      return { ok: false, error: error.message };
    }
  },

  async getMesaConDetalles(mesaId) {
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
        .single();

      if (error) throw error;
      return { ok: true, data };
    } catch (error) {
      console.error('❌ Error obteniendo mesa con detalles:', error);
      return { ok: false, error: error.message };
    }
  },

  // ✅ Obtener todas las mesas con estado de ocupación
  async getAllConEstado() {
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
        .order('numero', { ascending: true });

      if (error) throw error;
      return { ok: true, data: data || [] };
    } catch (error) {
      console.error('❌ Error obteniendo mesas con estado:', error);
      return { ok: false, error: error.message };
    }
  },

  // ✅ Obtener mesas ocupadas
  async getOcupadas() {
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
        .eq('estado', 'ocupada')
        .order('numero', { ascending: true });

      if (error) throw error;
      return { ok: true, data: data || [] };
    } catch (error) {
      console.error('❌ Error obteniendo mesas ocupadas:', error);
      return { ok: false, error: error.message };
    }
  },

  // ✅ Verificar si una mesa está libre
  async estaLibre(mesaId) {
    try {
      const { data, error } = await supabase
        .from('mesas')
        .select('estado')
        .eq('id', mesaId)
        .single();

      if (error) throw error;
      return { ok: true, libre: data?.estado === 'libre' };
    } catch (error) {
      console.error('❌ Error verificando estado de mesa:', error);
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