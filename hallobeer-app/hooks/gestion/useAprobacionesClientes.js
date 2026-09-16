import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useModal } from '@/components/modals/modal';
import { obtenerClientesPendientes, aprobarCliente, rechazarCliente } from '@/services';
import { supabase } from '@/lib/supabase';
import * as Haptics from 'expo-haptics';

export function useAprobacionesClientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroActual, setFiltroActual] = useState('todos');

  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();

  // Carga inicial y reutilizable
  const cargarClientes = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const res = await obtenerClientesPendientes();
    if (res.ok) {
      setClientes(res.data || []);
    } else {
      showAlert('Error', 'No se pudieron cargar los clientes pendientes.');
    }
    if (showLoading) setLoading(false);
  }, []); // Sin dependencias para evitar recrear la función

  useEffect(() => {
    // 1. Cargar datos iniciales
    cargarClientes();

    console.log('⚡ Iniciando suscripción en tiempo real...');

    // 2. Crear suscripción
    const channel = supabase
      .channel('perfiles_pendientes_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'perfiles'
        },
        (payload) => {
          console.log('🔔 Cambio detectado en perfiles:', payload.eventType);
          // Actualiza la lista sin activar el spinner global
          cargarClientes(false);
        }
      )
      .subscribe((status, err) => {
        console.log('📡 Estado suscripción:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Conectado a tiempo real');
        }
        if (status === 'CHANNEL_ERROR') {
          console.error('❌ Error en canal:', err);
        }
      });

    // 3. Limpieza estricta al desmontar el componente
    return () => {
      console.log('🧹 Limpiando suscripción');
      supabase.removeChannel(channel);
    };
  }, []);

  // 2. Lógica de Filtrado Puro (Búsqueda + Chips)
  const clientesFiltrados = useMemo(() => {
    return clientes.filter((c) => {
      const termino = busqueda.toLowerCase().trim();
      const coincideBusqueda =
        !termino ||
        c.nombre?.toLowerCase().includes(termino) ||
        c.apellido?.toLowerCase().includes(termino) ||
        c.dni?.includes(termino) ||
        c.email?.toLowerCase().includes(termino);

      if (!coincideBusqueda) return false;

      // Filtro por fecha de hoy
      if (filtroActual === 'hoy') {
        if (!c.created_at) return true;
        const fechaCliente = new Date(c.created_at).toDateString();
        const hoy = new Date().toDateString();
        return fechaCliente === hoy;
      }

      // Filtro por foto de DNI
      if (filtroActual === 'dni') {
        return Boolean(c.foto_dni_frente || c.foto_url);
      }

      return true;
    });
  }, [clientes, busqueda, filtroActual]);

  // 3. Acción de Aprobar Cliente
  const handleAprobar = (cliente) => {
    showConfirm(
      'Aprobar Cliente',
      `¿Deseás aprobar el registro de ${cliente.nombre} ${cliente.apellido}?`,
      {
        onAccept: async () => {
          const res = await aprobarCliente(cliente.id);
          if (res.ok) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            showSuccess('¡Cliente Aprobado!', `${cliente.nombre} ${cliente.apellido} ahora tiene acceso al bar.`);
            cargarClientes(false);
          } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showAlert('Error', res.error || 'No se pudo aprobar al cliente.');
          }
        }
      }
    );
  };

  // 4. Acción de Rechazar Cliente
  const handleRechazar = (cliente) => {
    showConfirm(
      'Rechazar Cliente',
      `¿Deseás rechazar la solicitud de ${cliente.nombre} ${cliente.apellido}?`,
      {
        acceptText: 'Rechazar',
        acceptVariant: 'danger',
        onAccept: async () => {
          const res = await rechazarCliente(cliente.id);
          if (res.ok) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            showAlert('Solicitud Rechazada', 'La solicitud del cliente fue rechazada.');
            cargarClientes(false);
          } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showAlert('Error', res.error || 'No se pudo rechazar la solicitud.');
          }
        }
      }
    );
  };

  // 5. Acción de Aprobar Todos
  const handleAprobarTodos = () => {
    if (clientes.length === 0) return;

    showConfirm(
      'Aprobar Todos los Clientes',
      `¿Deseás aprobar masivamente a los ${clientes.length} clientes pendientes?`,
      {
        acceptText: 'Aprobar Todos',
        onAccept: async () => {
          setLoading(true);
          for (const c of clientes) {
            await aprobarCliente(c.id);
          }
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess('¡Aprobación Masiva Completada!', 'Se aprobaron todos los clientes pendientes.');
          cargarClientes(false);
        }
      }
    );
  };

  return {
    clientesFiltrados,
    totalClientes: clientes.length,
    loading,
    busqueda,
    setBusqueda,
    filtroActual,
    setFiltroActual,
    handleAprobar,
    handleRechazar,
    handleAprobarTodos,
    recargar: cargarClientes,
    modalElement,
  };
}
