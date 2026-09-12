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
        .select('*, perfiles:cliente_registrado_id(nombre, apellido), mesas:mesa_id(numero), pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo))')
        .eq('estado', 'confirmado')
        .order('created_at', { ascending: true });

      if (error || !data) {
        setComidas([]);
        return;
      }

      const formateados = data
        .map((pedido) => {
          const detalle = (pedido.pedido_items || [])
            .map((pedidoItem) => ({
              nombre: pedidoItem.productos?.nombre || 'Producto',
              cantidad: pedidoItem.cantidad || 0,
              tipo: pedidoItem.productos?.tipo || 'plato',
            }))
            .filter((item) => item.tipo === 'plato' && item.cantidad > 0);

          if (!detalle.length) return null;

          return {
            id: pedido.id,
            mesa_numero: pedido.mesas?.numero || '1',
            platos_resumen: detalle.map((item) => `${item.cantidad}x ${item.nombre}`).join(', '),
            cliente: `${pedido.perfiles?.nombre || 'Mesa'} ${pedido.perfiles?.apellido || ''}`,
            foto_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=150',
            tiempo_transcurrido: 'En marcha',
            detalle,
          };
        })
        .filter(Boolean);

      setComidas(formateados);
    } catch (err) {
      console.error('Error al cargar comanda de cocina:', err);
      setComidas([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    cargarComidas();

    const channel = supabase
      .channel('comidas-cocina-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        () => {
          cargarComidas(false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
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
