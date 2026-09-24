import { useState, useEffect, useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { pagoService } from '@/services';
import { useModal } from '@/components/modals/modal';
import * as Haptics from 'expo-haptics';

export function useCobrosMozo() {
  const { showAlert, showSuccess, showConfirm, modalElement } = useModal();
  const [cobros, setCobros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [procesandoId, setProcesandoId] = useState(null);

  const cargarCobros = useCallback(async () => {
    try {
      setLoading(true);

      // 1. Consultar mesas ocupadas o con pedidos en estado 'pago_solicitado', 'recibido', etc.
      const { data: mesasOcupadas, error: mesasError } = await supabase
        .from('mesas')
        .select(`
          *,
          cliente:cliente_asignado_id (
            id,
            nombre,
            apellido,
            foto_url
          )
        `)
        .eq('activa', true)
        .eq('estado', 'ocupada')
        .order('numero', { ascending: true });

      if (mesasError) throw mesasError;

      if (!mesasOcupadas || mesasOcupadas.length === 0) {
        setCobros([]);
        return;
      }

      const mesaIds = mesasOcupadas.map((m) => m.id);

      // 2. Consultar pedidos asociados a estas mesas
      const { data: pedidosMesa, error: pedidosError } = await supabase
        .from('pedidos')
        .select(`
          *,
          pedido_items (
            id,
            cantidad,
            productos:producto_id (
              id,
              nombre,
              precio
            )
          )
        `)
        .in('mesa_id', mesaIds)
        .neq('estado', 'cancelado')
        .order('created_at', { ascending: false });

      if (pedidosError) throw pedidosError;

      // 3. Mapear cobros agrupados por mesa
      const cobrosFormateados = mesasOcupadas.map((mesa) => {
        const pedidosDeMesa = (pedidosMesa || []).filter((p) => p.mesa_id === mesa.id);
        const pedidoPrincipal = pedidosDeMesa.find((p) => p.estado === 'pago_solicitado' || pedidosDeMesa[0] || null);

        const clienteNombre = mesa.cliente
          ? `${mesa.cliente.nombre || ''} ${mesa.cliente.apellido || ''}`.trim()
          : 'Cliente Anónimo';

        const subtotal = pedidosDeMesa.reduce((acc, p) => acc + parseFloat(p.total || 0), 0);
        const propinaMonto = parseFloat(pedidoPrincipal?.propina_monto || 0);
        const descuentoPorcentaje = parseFloat(pedidoPrincipal?.descuento_porcentaje || 0);
        const descuentoMonto = subtotal * (descuentoPorcentaje / 100);
        const totalFinal = pedidoPrincipal?.total_final
          ? parseFloat(pedidoPrincipal.total_final)
          : Math.max(0, subtotal - descuentoMonto + propinaMonto);

        const itemsResumen = (pedidoPrincipal?.pedido_items || [])
          .map((i) => `${i.productos?.nombre || 'Producto'} x${i.cantidad}`)
          .join(', ');

        const details = (pedidoPrincipal?.pedido_items || []).map((i) => ({
          nombre: i.productos?.nombre || 'Producto',
          cantidad: i.cantidad,
          precio: i.productos?.precio || 0,
        }));

        const estadoMesaCobro = (pedidoPrincipal?.estado === 'pago_solicitado')
          ? 'pago_solicitado'
          : 'pendiente_cobro';

        return {
          id: pedidoPrincipal?.id || mesa.id,
          pedidoId: pedidoPrincipal?.id || null,
          mesaId: mesa.id,
          mesaNumero: mesa.numero,
          clienteId: mesa.cliente_asignado_id,
          cliente_nombre: clienteNombre,
          cliente_foto: mesa.cliente?.foto_url || null,
          subtotal,
          propinaPorcentaje: pedidoPrincipal?.propina_porcentaje || 0,
          propinaMonto,
          descuentoMonto,
          total: totalFinal,
          estado: estadoMesaCobro,
          estado_badge: estadoMesaCobro === 'pago_solicitado' ? '💳 Pago Solicitado' : '⏳ Cobro Pendiente',
          items_resumen: itemsResumen || 'Sin consumos registrados',
          details,
          hora_asignacion: mesa.hora_asignacion,
        };
      });

      setCobros(cobrosFormateados);
    } catch (error) {
      console.error('❌ Error al cargar cobros:', error);
      showAlert('Error', 'No se pudieron cargar las mesas a cobrar');
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useFocusEffect(
    useCallback(() => {
      cargarCobros();
    }, [cargarCobros])
  );

  // Realtime Subscriptions a mesas y pedidos
  useEffect(() => {
    const channel = supabase
      .channel(`cobros-mozo-realtime-${Math.random().toString(36).substring(2, 7)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => {
        cargarCobros();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mesas' }, () => {
        cargarCobros();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cargarCobros]);

  // Filtrado por búsqueda
  const cobrosFiltrados = cobros.filter((c) => {
    if (!busqueda.trim()) return true;
    const term = busqueda.toLowerCase().trim();
    return (
      c.mesaNumero.toString().includes(term) ||
      c.cliente_nombre.toLowerCase().includes(term) ||
      c.items_resumen.toLowerCase().includes(term)
    );
  });

  // Confirmar Cobro y Liberar Mesa
  const handleConfirmarCobro = async (cobroItem) => {
    const confirmado = await new Promise((resolve) => {
      showConfirm(
        `Confirmar Cobro Mesa #${cobroItem.mesaNumero}`,
        `¿Confirmás la acreditación del pago por $${cobroItem.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })} y la liberación de la mesa?`,
        {
          acceptText: 'Confirmar y Liberar',
          cancelText: 'Cancelar',
          acceptVariant: 'primary',
          onAccept: () => resolve(true),
          onCancel: () => resolve(false),
        }
      );
    });

    if (!confirmado) return;

    try {
      setProcesandoId(cobroItem.id);
      const res = await pagoService.confirmarCobroMozo({
        pedidoId: cobroItem.pedidoId,
        mesaId: cobroItem.mesaId,
        mesaNumero: cobroItem.mesaNumero,
        clienteId: cobroItem.clienteId,
      });

      if (!res.success) throw new Error(res.error);

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (e) { }

      showSuccess(
        'Cobro Confirmado',
        `El pago de la Mesa #${cobroItem.mesaNumero} fue acreditado. La mesa fue liberada y se notificó al Dueño y Supervisor.`
      );

      await cargarCobros();
    } catch (error) {
      console.error('❌ Error al confirmar cobro:', error);
      showAlert('Error', error.message || 'No se pudo confirmar el cobro');
    } finally {
      setProcesandoId(null);
    }
  };

  // Rechazar Pago
  const handleRechazarCobro = async (cobroItem) => {
    const confirmado = await new Promise((resolve) => {
      showConfirm(
        `Rechazar Pago Mesa #${cobroItem.mesaNumero}`,
        `¿Estás seguro que querés rechazar la solicitud de pago de la Mesa #${cobroItem.mesaNumero}?`,
        {
          acceptText: 'Rechazar Pago',
          cancelText: 'Cancelar',
          acceptVariant: 'danger',
          onAccept: () => resolve(true),
          onCancel: () => resolve(false),
        }
      );
    });

    if (!confirmado) return;

    try {
      setProcesandoId(cobroItem.id);
      const res = await pagoService.rechazarPagoMozo({
        pedidoId: cobroItem.pedidoId,
        clienteId: cobroItem.clienteId,
        mesaNumero: cobroItem.mesaNumero,
      });

      if (!res.success) throw new Error(res.error);

      showSuccess('Pago Rechazado', `Se notificó al cliente de la Mesa #${cobroItem.mesaNumero}.`);
      await cargarCobros();
    } catch (error) {
      console.error('❌ Error al rechazar cobro:', error);
      showAlert('Error', error.message || 'No se pudo rechazar el pago');
    } finally {
      setProcesandoId(null);
    }
  };

  return {
    cobrosFiltrados,
    totalCobros: cobrosFiltrados.length,
    loading,
    busqueda,
    setBusqueda,
    procesandoId,
    handleConfirmarCobro,
    handleRechazarCobro,
    cargarCobros,
    modalElement,
  };
}
