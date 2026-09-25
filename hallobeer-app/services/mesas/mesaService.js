import { supabase } from '../../lib/supabase';
import { subirFotoMesaDB } from '../infra/storageService';
import { enviarNotificacion } from '../notificaciones/notificacionService';
import { enviarNotificacionPushAsync } from '../infra/pushService';

export const asignarMesaACliente = async ({ registroId, clienteId, mesaNumero }) => {
  const { error } = await supabase
    .from('lista_espera')
    .update({
      estado: 'asignado',
      mesa_numero: mesaNumero
    })
    .eq('id', registroId);

  if (error) {
    console.error('Error al asignar mesa en Supabase:', error.message);
    return { success: false, error: error.message };
  }

  if (clienteId) {
    await enviarNotificacionPushAsync({
      targetUserIds: [clienteId],
      title: '🍺 ¡Tu mesa está lista!',
      body: `El Metre te asignó la Mesa #${mesaNumero}. Podés tomar asiento en el salón.`,
      data: { mesaNumero }
    });
  }

  return { success: true };
};

export const asignarClienteAMesa = async (mesaId, clienteId, listaEsperaId, comensales = 1) => {
  try {
    const [clienteResult, mesaResult] = await Promise.all([
      supabase
        .from('perfiles')
        .select('id, nombre, apellido, push_token')
        .eq('id', clienteId)
        .maybeSingle(),
      supabase
        .from('mesas')
        .select('numero')
        .eq('id', mesaId)
        .single()
    ]);

    const cliente = clienteResult?.data || null;
    const mesa = mesaResult?.data || null;

    if (!cliente) {
      console.error('❌ Cliente no encontrado con ID:', clienteId);
    }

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

    const { error: listaError } = await supabase
      .from('lista_espera')
      .update({
        estado: 'asignado',
        mesa_asignada_id: mesaId,
        hora_asignacion: new Date().toISOString()
      })
      .eq('id', listaEsperaId);

    if (listaError) throw listaError;

    if (cliente) {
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
        }
      });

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
    }

    return { ok: true };
  } catch (error) {
    console.error('❌ Error asignando cliente a mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const liberarMesa = async (mesaId) => {
  try {
    const { data: mesa, error: getError } = await supabase
      .from('mesas')
      .select('cliente_asignado_id, lista_espera_id')
      .eq('id', mesaId)
      .single();

    if (getError) throw getError;

    // 1. Cancelar lista de espera
    if (mesa?.lista_espera_id) {
      const { error: listaError } = await supabase
        .from('lista_espera')
        .update({ estado: 'cancelado' })
        .eq('id', mesa.lista_espera_id);

      if (listaError) throw listaError;
    }

    // 2. Obtener los IDs de los pedidos de esta mesa
    const { data: pedidosDeMesa, error: getPedidosError } = await supabase
      .from('pedidos')
      .select('id')
      .eq('mesa_id', mesaId);

    if (getPedidosError) throw getPedidosError;

    // 3. Borrar items, pedidos y mensajes de chat
    if (pedidosDeMesa && pedidosDeMesa.length > 0) {
      const pedidoIds = pedidosDeMesa.map(p => p.id);

      // 3.1 Borrar items del pedido
      const { error: itemsError } = await supabase
        .from('pedido_items')
        .delete()
        .in('pedido_id', pedidoIds);

      if (itemsError) {
        console.warn('Advertencia: No se pudieron borrar los items:', itemsError);
      }

      // 3.2 Borrar pedidos
      const { error: pedidosError } = await supabase
        .from('pedidos')
        .delete()
        .in('id', pedidoIds);

      if (pedidosError) {
        console.warn('Advertencia: No se pudieron borrar los pedidos:', pedidosError);
      }
    }

    // ✅ 4. BORRAR MENSAJES DEL CHAT DE ESTA MESA
    const { error: chatError } = await supabase
      .from('mensajes_chat')
      .delete()
      .eq('mesa_id', mesaId);

    if (chatError) {
      console.warn('Advertencia: No se pudieron borrar los mensajes del chat:', chatError);
    }

    // 5. Liberar la mesa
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

    if (mesaError) throw mesaError;

    return { ok: true };
  } catch (error) {
    console.error('❌ Error liberando mesa:', error);
    return { ok: false, error: error.message };
  }
};

export const obtenerTodasLasMesas = async () => {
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

export const obtenerMesasLibres = async () => {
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

export const obtenerMesaConDetalles = async (mesaId) => {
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

export const obtenerTodasLasMesasConEstado = async () => {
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

export const obtenerMesasOcupadas = async () => {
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
          foto_url,
          push_token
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

export const existeMesa = async (numero) => {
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

export const generarCodigoQRMesa = (numero) => {
  return JSON.stringify({
    tipo: 'mesa',
    mesaNumero: numero,
    timestamp: Date.now(),
  });
};

export const crearMesa = async (mesaData) => {
  try {
    const { numero, capacidad, tipo, fotoUri } = mesaData;

    if (!numero) throw new Error('El número de mesa es obligatorio');
    if (!capacidad || parseInt(capacidad) <= 0) {
      throw new Error('La capacidad debe ser mayor a 0');
    }

    if (!fotoUri) {                                          
      throw new Error('La fotografía de la mesa es obligatoria');
    }

    const existCheck = await existeMesa(parseInt(numero));
    if (!existCheck.ok) throw new Error(existCheck.error);
    if (existCheck.exists) {
      throw new Error(`Ya existe una mesa con el número ${numero}`);
    }

    let fotoUrl = null;

    if (fotoUri) {
      const uploadResult = await subirFotoMesaDB(fotoUri, numero);
      if (!uploadResult.ok) {
        throw new Error(uploadResult.error || 'Error al subir la foto');
      }
      fotoUrl = uploadResult.url;
    }

    const codigoQRInicial = JSON.stringify({
      tipo: 'mesa',
      mesaNumero: parseInt(numero),
      timestamp: Date.now(),
    });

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

    const codigoQR = JSON.stringify({
      tipo: 'mesa',
      mesaId: data.id,
      mesaNumero: data.numero,
    });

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

export const obtenerMesaPorId = async (id) => {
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

export const desactivarMesa = async (id) => {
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

export const actualizarFotoMesa = async (id, fotoUri, numero) => {
  try {
    const uploadResult = await subirFotoMesaDB(fotoUri, numero);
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
  const channelId = `mesas-cliente-${userId}-${Math.random().toString(36).substring(2, 7)}`;
  const channel = supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'mesas',
      },
      (payload) => {
        if (callback) callback(payload);
      }
    )
    .subscribe((status) => {
      console.log('📡 Realtime mesas cliente:', status);
    });

  return channel;
};

export const suscribirCambiosMesasDB = (callback) => {
  const channelId = `mesas-global-${Math.random().toString(36).substring(2, 7)}`;
  const channel = supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'mesas',
      },
      (payload) => {
        if (callback) callback(payload);
      }
    )
    .subscribe((status) => {
      console.log('📡 Realtime mesas global:', status);
    });

  return channel;
};


export const ocuparMesaManual = async (mesaId) => {
  try {
    const { data, error } = await supabase
      .from('mesas')
      .update({
        estado: 'ocupada',
        cliente_asignado_id: null,
        lista_espera_id: null,
        hora_asignacion: new Date().toISOString()
      })
      .eq('id', mesaId)
      .select()
      .single();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error al ocupar mesa manualmente:', error);
    return { ok: false, error: error.message };
  }
};

export const desocuparMesaManual = async (mesaId) => {
  try {
    const { data: mesa, error: checkError } = await supabase
      .from('mesas')
      .select('cliente_asignado_id')
      .eq('id', mesaId)
      .single();

    if (checkError) throw checkError;

    if (mesa?.cliente_asignado_id) {
      return { ok: false, error: 'No se puede desocupar manualmente una mesa que tiene un cliente asignado.' };
    }

    const { data, error } = await supabase
      .from('mesas')
      .update({
        estado: 'libre',
        cliente_asignado_id: null,
        lista_espera_id: null,
        comensales_asignados: null,
        hora_asignacion: null
      })
      .eq('id', mesaId)
      .select()
      .single();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error al desocupar mesa manualmente:', error);
    return { ok: false, error: error.message };
  }
};

export const removerSubscripcionDB = (channel) => {
  if (channel) {
    supabase.removeChannel(channel);
  }
};

export const obtenerClienteEnListaEsperaDB = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from('lista_espera')
      .select('id, estado')
      .eq('cliente_registrado_id', clienteId)
      .eq('estado', 'esperando')
      .maybeSingle();

    if (error) throw error;
    return { ok: true, data };
  } catch (error) {
    console.error('Error buscando cliente en lista de espera:', error);
    return { ok: false, error: error.message };
  }
};

export const mesaService = {
  obtenerTodas: obtenerTodasLasMesas,
  obtenerLibres: obtenerMesasLibres,
  asignarClienteAMesa,
  liberarMesa,
  ocuparMesaManual,
  desocuparMesaManual,
  obtenerConDetalles: obtenerMesaConDetalles,
  obtenerTodasConEstado: obtenerTodasLasMesasConEstado,
  obtenerOcupadas: obtenerMesasOcupadas,
  estaLibre: estaMesaLibre,
  existeMesa,
  generarCodigoQR: generarCodigoQRMesa,
  crear: crearMesa,
  cambiarEstado: cambiarEstadoMesa,
  obtenerPorId: obtenerMesaPorId,
  desactivar: desactivarMesa,
  actualizarFoto: actualizarFotoMesa,
  obtenerMesaAsignada: obtenerMesaAsignadaClienteDB,
  obtenerMesaOcupada: obtenerMesaOcupadaClienteDB,
  obtenerMesaPorQrData: obtenerMesaPorQrDataDB,
  obtenerClienteEnListaEspera: obtenerClienteEnListaEsperaDB,
  suscribirCambiosMesas: suscribirCambiosMesasDB,
  suscribirCambiosMesasCliente: suscribirCambiosMesasClienteDB,
  removerSubscripcionDB,
};

