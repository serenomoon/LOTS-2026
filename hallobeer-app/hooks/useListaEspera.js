// hooks/useListaEspera.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useModal } from '@/components';
import { mesaService } from '@/services';

export const useListaEspera = () => {
  const [clientes, setClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [showSelectorMesa, setShowSelectorMesa] = useState(false);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [mesasDisponibles, setMesasDisponibles] = useState([]);
  
  const { showAlert, showSuccess, showConfirm, ModalComponent } = useModal();
  const channelRef = useRef(null);
  const isSubscribedRef = useRef(false);

  const calcularTiempoEspera = (createdAt) => {
    if (!createdAt) return 'Hace un momento';
    try {
      const entrada = new Date(createdAt);
      const ahora = new Date();
      const diffMs = ahora - entrada;
      const diffMin = Math.floor(diffMs / 60000);
      
      if (diffMin < 1) return 'Hace un momento';
      if (diffMin < 60) return `Hace ${diffMin} min`;
      const diffHoras = Math.floor(diffMin / 60);
      return `Hace ${diffHoras}h ${diffMin % 60}min`;
    } catch (e) {
      return 'Hace un momento';
    }
  };

  const obtenerListaEspera = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('lista_espera')
        .select(`
          id,
          cliente_registrado_id,
          comensales,
          estado,
          created_at
        `)
        .eq('estado', 'esperando')
        .not('cliente_registrado_id', 'is', null)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (!data || data.length === 0) {
        setClientes([]);
        setClientesFiltrados([]);
        setLoading(false);
        return;
      }

      const ids = data.map(item => item.cliente_registrado_id);

      const { data: perfiles, error: perfilesError } = await supabase
        .from('perfiles')
        .select('id, nombre, apellido, dni, foto_url')
        .in('id', ids);

      if (perfilesError) throw perfilesError;

      const clientesConTiempo = data.map(item => {
        const perfil = perfiles?.find(p => p.id === item.cliente_registrado_id);

        return {
          id: item.cliente_registrado_id,
          lista_espera_id: item.id,
          comensales: item.comensales || 1,
          tiempo_espera: calcularTiempoEspera(item.created_at),
          nombre: perfil?.nombre || 'Cliente',
          apellido: perfil?.apellido || 'Sin apellido',
          dni: perfil?.dni || 'Sin DNI',
          foto_url: perfil?.foto_url || null,
        };
      });

      setClientes(clientesConTiempo);
      setClientesFiltrados(clientesConTiempo);
    } catch (error) {
      console.error('❌ Error al obtener lista de espera:', error);
      showAlert('Error', 'No se pudo cargar la lista de espera');
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Cargar datos iniciales (solo una vez)
  useEffect(() => {
    obtenerListaEspera();
  }, []);

  // ✅ Suscripción en tiempo real (independiente)
  useEffect(() => {
    // Si ya hay una suscripción activa, no crear otra
    if (isSubscribedRef.current) {
      console.log('⚠️ Ya hay una suscripción activa, saltando...');
      return;
    }

    console.log('📡 Iniciando suscripción en tiempo real...');
    isSubscribedRef.current = true;

    // Crear canal con nombre único para evitar conflictos
    const channelName = `lista_espera_changes_${Date.now()}`;
    
    // Realtime habilitado en Supabase con:
    // ALTER PUBLICATION supabase_realtime ADD TABLE lista_espera;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lista_espera',
        },
        (payload) => {
          console.log('🔔 Cambio detectado:', payload.eventType);
          obtenerListaEspera();
        }
      )
      .subscribe((status, err) => {
        console.log('📡 Estado suscripción:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Conectado a tiempo real');
        }
        if (status === 'CHANNEL_ERROR') {
          console.error('❌ Error:', err);
          isSubscribedRef.current = false;
        }
        if (status === 'CLOSED') {
          isSubscribedRef.current = false;
        }
      });

    channelRef.current = channel;

    return () => {
      console.log('🧹 Limpiando suscripción');
      isSubscribedRef.current = false;
      
      if (channelRef.current) {
        const channelToRemove = channelRef.current;
        channelRef.current = null;
        supabase.removeChannel(channelToRemove).catch((err) => {
          console.log('⚠️ Error al remover canal:', err);
        });
      }
    };
  }, [obtenerListaEspera]);

  const abrirSelectorMesas = async (cliente) => {
    try {
      const result = await mesaService.getLibres();
      if (!result.ok) {
        showAlert('Error', result.error);
        return;
      }

      if (result.data.length === 0) {
        showAlert('Sin mesas', 'No hay mesas disponibles para asignar');
        return;
      }

      setMesasDisponibles(result.data);
      setClienteSeleccionado(cliente);
      setShowSelectorMesa(true);
    } catch (error) {
      console.error('❌ Error al obtener mesas:', error);
      showAlert('Error', 'No se pudo obtener las mesas disponibles');
    }
  };

  const handleSeleccionarMesa = async (mesaId, cliente) => {
    console.log(mesaId, cliente);
    try {
      setShowSelectorMesa(false);
      
      const mesa = mesasDisponibles.find(m => m.id === mesaId);
      if (!mesa) {
        showAlert('Error', 'Mesa no encontrada');
        return;
      }

      const asignarResult = await mesaService.asignarClienteAMesa(
        mesa.id,
        cliente.id,
        cliente.lista_espera_id,
        cliente.comensales || 1
      );

      if (!asignarResult.ok) {
        showAlert('Error', asignarResult.error);
        return;
      }

      showSuccess(
        '¡Mesa Asignada!',
        `${cliente.nombre} ${cliente.apellido} asignado a Mesa ${mesa.numero}`
      );
    } catch (error) {
      console.error('❌ Error al asignar mesa:', error);
      showAlert('Error', 'No se pudo asignar la mesa');
    }
  };

  const handleAsignarMesa = async (cliente) => {
    await abrirSelectorMesas(cliente);
  };

  const handleCancelarEspera = async (cliente) => {
    try {
      showConfirm(
        'Cancelar Espera',
        `¿Remover a ${cliente.nombre} ${cliente.apellido} de la lista de espera?`,
        {
          acceptText: 'Remover',
          onAccept: async () => {
            const { error } = await supabase
              .from('lista_espera')
              .update({ estado: 'cancelado' })
              .eq('id', cliente.lista_espera_id);

            if (error) throw error;

            showSuccess('Cliente removido', `${cliente.nombre} ${cliente.apellido} ha sido removido`);
          },
          onCancel: () => {}
        }
      );
    } catch (error) {
      console.error('❌ Error al cancelar espera:', error);
      showAlert('Error', 'No se pudo remover al cliente');
    }
  };

  useEffect(() => {
    if (!busqueda.trim()) {
      setClientesFiltrados(clientes);
      return;
    }

    const filtrados = clientes.filter(cliente => 
      cliente.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      cliente.apellido?.toLowerCase().includes(busqueda.toLowerCase()) ||
      cliente.dni?.includes(busqueda)
    );
    setClientesFiltrados(filtrados);
  }, [busqueda, clientes]);

  return {
    clientesFiltrados,
    totalEnEspera: clientesFiltrados.length,
    loading,
    busqueda,
    setBusqueda,
    handleAsignarMesa,
    handleCancelarEspera,
    modalElement: <ModalComponent />,
    refetch: obtenerListaEspera,
    showSelectorMesa,
    mesasDisponibles,
    clienteSeleccionado,
    handleSeleccionarMesa,
    setShowSelectorMesa,
  };
};