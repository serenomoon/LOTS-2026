import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useModal } from '@/components/modals/modal';
import { mesaService } from '@/services';

export const useListaEspera = () => {
  const [clientes, setClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos'); // 'todos' | 'registrados' | 'anonimos'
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

      // ✅ Traer perfiles incluyendo el 'rol'
      const { data: perfiles, error: perfilesError } = await supabase
        .from('perfiles')
        .select('id, nombre, apellido, dni, foto_url, rol')  // 👈 Incluir rol
        .in('id', ids);

      if (perfilesError) throw perfilesError;

      const clientesConTiempo = data.map(item => {
        const perfil = perfiles?.find(p => p.id === item.cliente_registrado_id);
        const esAnonimo = perfil?.rol === 'cliente_anonimo';  // 👈 Detectar anónimo

        return {
          id: item.cliente_registrado_id,
          lista_espera_id: item.id,
          comensales: item.comensales || 1,
          tiempo_espera: calcularTiempoEspera(item.created_at),
          nombre: perfil?.nombre || 'Cliente',
          apellido: perfil?.apellido || '',
          dni: perfil?.dni || 'Sin DNI',
          foto_url: perfil?.foto_url || null,
          rol: perfil?.rol || 'cliente',
          esAnonimo,  // 👈 Flag para el filtro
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

  // Cargar datos iniciales
  useEffect(() => {
    obtenerListaEspera();
  }, []);

  // Suscripción en tiempo real
  useEffect(() => {
    if (isSubscribedRef.current) return;

    isSubscribedRef.current = true;
    const channelName = `lista_espera_changes_${Date.now()}`;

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
          obtenerListaEspera();
        }
      )
      .subscribe((status, err) => {
        if (status === 'CHANNEL_ERROR') {
          isSubscribedRef.current = false;
        }
        if (status === 'CLOSED') {
          isSubscribedRef.current = false;
        }
      });

    channelRef.current = channel;

    return () => {
      isSubscribedRef.current = false;
      if (channelRef.current) {
        const channelToRemove = channelRef.current;
        channelRef.current = null;
        supabase.removeChannel(channelToRemove).catch(() => {});
      }
    };
  }, [obtenerListaEspera]);

  const abrirSelectorMesas = async (cliente) => {
    try {
      const result = await mesaService.obtenerLibres();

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

  // ✅ Filtro combinado: tipo + búsqueda
  useEffect(() => {
    let filtrados = [...clientes];

    // 1. Filtrar por tipo
    if (filtroTipo === 'registrados') {
      filtrados = filtrados.filter(c => !c.esAnonimo);
    } else if (filtroTipo === 'anonimos') {
      filtrados = filtrados.filter(c => c.esAnonimo);
    }

    // 2. Filtrar por búsqueda
    if (busqueda.trim()) {
      filtrados = filtrados.filter(cliente =>
        cliente.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
        cliente.apellido?.toLowerCase().includes(busqueda.toLowerCase()) ||
        cliente.dni?.includes(busqueda)
      );
    }

    setClientesFiltrados(filtrados);
  }, [busqueda, clientes, filtroTipo]);

  // Contadores para los botones
  const totalRegistrados = clientes.filter(c => !c.esAnonimo).length;
  const totalAnonimos = clientes.filter(c => c.esAnonimo).length;

  return {
    clientesFiltrados,
    totalEnEspera: clientes.length,
    totalRegistrados,
    totalAnonimos,
    loading,
    busqueda,
    setBusqueda,
    filtroTipo,
    setFiltroTipo,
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