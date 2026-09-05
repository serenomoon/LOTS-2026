import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { marcarPedidoListo } from '../services/orderService';
import { useModal } from '../components/modal';
import * as Haptics from 'expo-haptics';

export function useBebidasBar() {
  const [bebidas, setBebidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();

  const cargarBebidas = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, perfiles:cliente_registrado_id(nombre, apellido), mesas:mesa_id(numero)')
        .eq('estado', 'confirmado')
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) {
        // Datos de muestra realistas para el Bartender
        setBebidas([
          {
            id: 'bar-1',
            mesa_numero: '4',
            bebidas_resumen: '2x Pinta IPA 500ml (Cerveza Tirada), 1x Fernet Branca con Coca',
            cliente: 'Juan Pérez',
            foto_url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=150',
            tiempo_transcurrido: 'Hace 4 min',
          },
          {
            id: 'bar-2',
            mesa_numero: '2',
            bebidas_resumen: '2x Honey Ale 500ml, 1x Gin Tonic de Frutos Rojos',
            cliente: 'María Soria',
            foto_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=150',
            tiempo_transcurrido: 'Hace 9 min',
          },
          {
            id: 'bar-3',
            mesa_numero: '6',
            bebidas_resumen: '4x Pinta Stout Negra 500ml',
            cliente: 'Lucas Romero',
            foto_url: 'https://images.unsplash.com/photo-1538488881523-4326c074ed88?w=150',
            tiempo_transcurrido: 'Hace 2 min',
          },
        ]);
      } else {
        const formateados = data.map((item) => ({
          id: item.id,
          mesa_numero: item.mesas?.numero || '1',
          bebidas_resumen: 'Comanda de barra en marcha',
          cliente: `${item.perfiles?.nombre || 'Mesa'} ${item.perfiles?.apellido || ''}`,
          foto_url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=150',
          tiempo_transcurrido: 'En marcha',
        }));
        setBebidas(formateados);
      }
    } catch (err) {
      console.error('Error al cargar comanda de bar:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarBebidas();
  }, []);

  const bebidasFiltradas = useMemo(() => {
    return bebidas.filter((b) => {
      const termino = busqueda.toLowerCase().trim();
      return (
        !termino ||
        b.mesa_numero?.toString().includes(termino) ||
        b.bebidas_resumen?.toLowerCase().includes(termino) ||
        b.cliente?.toLowerCase().includes(termino)
      );
    });
  }, [bebidas, busqueda]);

  const handleMarcarListo = (bebida) => {
    showConfirm(
      'Bebidas Listas en Barra',
      `¿Confirmar que los tragos/cervezas de Mesa #${bebida.mesa_numero} están listos en la barra?`,
      {
        acceptText: '🍺 Notificar al Mozo',
        onAccept: async () => {
          await marcarPedidoListo({ pedidoId: bebida.id, mesaNumero: bebida.mesa_numero });
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          showSuccess(
            '¡Barra Notificada!',
            `Se notificó al mozo para retirar las bebidas de la Mesa #${bebida.mesa_numero}.`
          );
          setBebidas((prev) => prev.filter((item) => item.id !== bebida.id));
        },
      }
    );
  };

  return {
    bebidasFiltradas,
    totalBebidas: bebidas.length,
    loading,
    busqueda,
    setBusqueda,
    handleMarcarListo,
    recargar: cargarBebidas,
    modalElement,
  };
}
