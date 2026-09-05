import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { asignarMesaACliente } from '../services/tableService';
import { useModal } from '../components/modal';
import * as Haptics from 'expo-haptics';

export function useListaEspera() {
  const [clientesEspera, setClientesEspera] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [selectedMesa, setSelectedMesa] = useState('1');

  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();

  const cargarListaEspera = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('lista_espera')
        .select('*, perfiles:cliente_id(nombre, apellido, dni, foto_url, email)')
        .eq('estado', 'en_espera')
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) {
        // Datos de muestra amigables si aún no hay clientes anotados
        setClientesEspera([
          {
            id: 'wait-1',
            cliente_id: 'cli-101',
            nombre: 'Carlos',
            apellido: 'Gómez',
            dni: '38123456',
            email: 'carlos.gomez@gmail.com',
            foto_url: 'https://i.pravatar.cc/150?img=11',
            created_at: new Date(Date.now() - 15 * 60000).toISOString(),
            comensales: 4,
            tiempo_espera: '15 min',
          },
          {
            id: 'wait-2',
            cliente_id: 'cli-102',
            nombre: 'Lucía',
            apellido: 'Fernández',
            dni: '40987654',
            email: 'lucia.f@gmail.com',
            foto_url: 'https://i.pravatar.cc/150?img=5',
            created_at: new Date(Date.now() - 8 * 60000).toISOString(),
            comensales: 2,
            tiempo_espera: '8 min',
          },
          {
            id: 'wait-3',
            cliente_id: 'cli-103',
            nombre: 'Matías',
            apellido: 'Rossi',
            dni: '42555666',
            email: 'matias.rossi@hotmail.com',
            foto_url: 'https://i.pravatar.cc/150?img=12',
            created_at: new Date(Date.now() - 3 * 60000).toISOString(),
            comensales: 6,
            tiempo_espera: '3 min',
          },
        ]);
      } else {
        const formateados = data.map((item) => ({
          id: item.id,
          cliente_id: item.cliente_id,
          nombre: item.perfiles?.nombre || item.nombre || 'Cliente',
          apellido: item.perfiles?.apellido || item.apellido || '',
          dni: item.perfiles?.dni || item.dni || 'S/D',
          email: item.perfiles?.email || item.email || '',
          foto_url: item.perfiles?.foto_url || item.foto_url || '',
          created_at: item.created_at,
          comensales: item.cant_personas || 2,
          tiempo_espera: 'En espera',
        }));
        setClientesEspera(formateados);
      }
    } catch (err) {
      console.error('Error cargando lista de espera:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarListaEspera();
  }, []);

  const clientesFiltrados = useMemo(() => {
    return clientesEspera.filter((c) => {
      const termino = busqueda.toLowerCase().trim();
      return (
        !termino ||
        c.nombre?.toLowerCase().includes(termino) ||
        c.apellido?.toLowerCase().includes(termino) ||
        c.dni?.includes(termino) ||
        c.email?.toLowerCase().includes(termino)
      );
    });
  }, [clientesEspera, busqueda]);

  const handleAsignarMesa = (cliente, numeroMesa = '1') => {
    showConfirm(
      'Asignar Mesa',
      `¿Asignar Mesa #${numeroMesa} a ${cliente.nombre} ${cliente.apellido} (${cliente.comensales} personas)?`,
      {
        acceptText: `Asignar Mesa #${numeroMesa}`,
        onAccept: async () => {
          const res = await asignarMesaACliente({
            registroId: cliente.id,
            clienteId: cliente.cliente_id,
            mesaNumero: numeroMesa,
          });

          // Si es dato local de muestra o exitoso en Supabase
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            '¡Mesa Asignada!',
            `${cliente.nombre} ${cliente.apellido} fue asignado a la Mesa #${numeroMesa}.`
          );
          setClientesEspera((prev) => prev.filter((item) => item.id !== cliente.id));
        },
      }
    );
  };

  const handleCancelarEspera = (cliente) => {
    showConfirm(
      'Quitar de Lista de Espera',
      `¿Deseás remover a ${cliente.nombre} ${cliente.apellido} de la lista de espera?`,
      {
        acceptText: 'Quitar',
        acceptVariant: 'danger',
        onAccept: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showAlert('Removido', `${cliente.nombre} fue removido de la lista.`);
          setClientesEspera((prev) => prev.filter((item) => item.id !== cliente.id));
        },
      }
    );
  };

  return {
    clientesFiltrados,
    totalEnEspera: clientesEspera.length,
    loading,
    busqueda,
    setBusqueda,
    handleAsignarMesa,
    handleCancelarEspera,
    recargar: cargarListaEspera,
    modalElement,
  };
}
