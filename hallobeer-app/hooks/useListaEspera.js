// hooks/useListaEspera.js
import { useState, useEffect, useCallback } from 'react';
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

  const obtenerListaEspera = useCallback(async () => {
    console.log('📡 Consultando lista de espera...');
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

      if (error) {
        console.error('❌ Error en consulta:', error);
        throw error;
      }

      console.log('📦 Datos de lista_espera:', data);

      if (!data || data.length === 0) {
        console.log('⚠️ No hay clientes en espera');
        setClientes([]);
        setClientesFiltrados([]);
        setLoading(false);
        return;
      }

      const ids = data.map(item => item.cliente_registrado_id);
      console.log('🔑 IDs de clientes:', ids);

      const { data: perfiles, error: perfilesError } = await supabase
        .from('perfiles')
        .select('id, nombre, apellido, dni, foto_url')
        .in('id', ids);

      if (perfilesError) {
        console.error('❌ Error en perfiles:', perfilesError);
        throw perfilesError;
      }

      console.log('👤 Perfiles encontrados:', perfiles);

      const clientesConTiempo = data.map(item => {
        const perfil = perfiles?.find(p => p.id === item.cliente_registrado_id);
        
        if (!perfil) {
          console.warn(`⚠️ Perfil no encontrado para ID: ${item.cliente_registrado_id}`);
        }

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

      console.log('✅ Clientes procesados:', clientesConTiempo);
      setClientes(clientesConTiempo);
      setClientesFiltrados(clientesConTiempo);
    } catch (error) {
      console.error('❌ Error al obtener lista de espera:', error);
      showAlert('Error', 'No se pudo cargar la lista de espera');
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Nueva función para abrir el selector de mesas
  const abrirSelectorMesas = async (cliente) => {
    try {
      // Obtener mesas libres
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

  // ✅ Función para asignar la mesa seleccionada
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
      obtenerListaEspera();
    } catch (error) {
      console.error('❌ Error al asignar mesa:', error);
      showAlert('Error', 'No se pudo asignar la mesa');
    }
  };

  // ✅ Versión simplificada de handleAsignarMesa (ahora abre el selector)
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
            obtenerListaEspera();
          },
          onCancel: () => {}
        }
      );
    } catch (error) {
      console.error('❌ Error al cancelar espera:', error);
      showAlert('Error', 'No se pudo remover al cliente');
    }
  };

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

  // Efecto para cargar al inicio
  useEffect(() => {
    obtenerListaEspera();
  }, []);

  // Efecto para filtrar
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
    // ✅ Nuevos estados para el selector
    showSelectorMesa,
    mesasDisponibles,
    clienteSeleccionado,
    handleSeleccionarMesa,
    setShowSelectorMesa,
  };
};