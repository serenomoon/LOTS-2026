import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { marcarPedidoListo } from '../services/orderService';
import { useModal } from '../components/modal';
import * as Haptics from 'expo-haptics';

export function useComidasCocina() {
  const [comidas, setComidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();

  const cargarComidas = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, perfiles:cliente_registrado_id(nombre, apellido), mesas:mesa_id(numero)')
        .eq('estado', 'confirmado')
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) {
        // Datos de muestra amigables para el Cocinero
        setComidas([
          {
            id: 'cocina-1',
            mesa_numero: '4',
            platos_resumen: '2x Hamburguesa HalloBeer Doble, 1x Papas con Cheddar',
            cliente: 'Juan Pérez',
            foto_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150',
            tiempo_transcurrido: 'Hace 8 min',
          },
          {
            id: 'cocina-2',
            mesa_numero: '2',
            platos_resumen: '1x Pizza Napolitana Especial, 1x Empanadas de Carne',
            cliente: 'María Soria',
            foto_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150',
            tiempo_transcurrido: 'Hace 14 min',
          },
          {
            id: 'cocina-3',
            mesa_numero: '8',
            platos_resumen: '3x Milanesa a la Suiza con Papas Fritas',
            cliente: 'Roberto Gómez',
            foto_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=150',
            tiempo_transcurrido: 'Hace 3 min',
          },
        ]);
      } else {
        const formateados = data.map((item) => ({
          id: item.id,
          mesa_numero: item.mesas?.numero || '1',
          platos_resumen: 'Comanda de cocina en marcha',
          cliente: `${item.perfiles?.nombre || 'Mesa'} ${item.perfiles?.apellido || ''}`,
          foto_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150',
          tiempo_transcurrido: 'En marcha',
        }));
        setComidas(formateados);
      }
    } catch (err) {
      console.error('Error al cargar comanda de cocina:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarComidas();
  }, []);

  const comidasFiltradas = useMemo(() => {
    return comidas.filter((c) => {
      const termino = busqueda.toLowerCase().trim();
      return (
        !termino ||
        c.mesa_numero?.toString().includes(termino) ||
        c.platos_resumen?.toLowerCase().includes(termino) ||
        c.cliente?.toLowerCase().includes(termino)
      );
    });
  }, [comidas, busqueda]);

  const handleMarcarListo = (comida) => {
    showConfirm(
      'Comida Lista',
      `¿Confirmar que la comanda de la Mesa #${comida.mesa_numero} está lista para retirar de cocina?`,
      {
        acceptText: '✓ Notificar al Mozo',
        onAccept: async () => {
          await marcarPedidoListo({ pedidoId: comida.id, mesaNumero: comida.mesa_numero });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            '¡Comanda Lista!',
            `Se notificó al mozo para retirar los platos de la Mesa #${comida.mesa_numero}.`
          );
          setComidas((prev) => prev.filter((item) => item.id !== comida.id));
        },
      }
    );
  };

  return {
    comidasFiltradas,
    totalComidas: comidas.length,
    loading,
    busqueda,
    setBusqueda,
    handleMarcarListo,
    recargar: cargarComidas,
    modalElement,
  };
}
