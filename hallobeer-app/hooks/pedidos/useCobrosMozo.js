import { useState, useEffect, useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { pagoService } from '@/services';
import { useModal } from '@/components/modals/modal';
import { useAuth } from '@/hooks/auth/useAuth';
import * as Haptics from 'expo-haptics';

export function useCobrosMozo() {
  const { user } = useAuth();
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
            *,
            productos (
              *
            )
          )
        `)
        .in('mesa_id', mesaIds)
        .not('estado', 'in', '("pagado","cancelado")')
        .order('created_at', { ascending: false });

      if (pedidosError) throw pedidosError;

      // 3. Mapear cobros agrupados por mesa
      const cobrosFormateados = mesasOcupadas
        .map((mesa) => {
          const todosPedidosDeMesa = (pedidosMesa || []).filter((p) => {
            if (p.mesa_id !== mesa.id) return false;
            if (p.estado === 'pagado' || p.estado === 'cancelado') return false;
            if (mesa.cliente_asignado_id && p.cliente_registrado_id && p.cliente_registrado_id !== mesa.cliente_asignado_id) {
              return false;
            }
            if (mesa.hora_asignacion && p.created_at) {
              const horaAsig = new Date(mesa.hora_asignacion).getTime();
              const horaPed = new Date(p.created_at).getTime();
              if (horaPed < horaAsig - 120000) return false;
            }
            return true;
          });

          // Para la pantalla de Cobros, considerar ÚNICAMENTE pedidos entregados en mesa o con pago solicitado
          const pedidosDeMesa = todosPedidosDeMesa.filter((p) =>
            ['entregado', 'recibido', 'pago_solicitado'].includes(p.estado)
          );

          if (pedidosDeMesa.length === 0) return null;

          const hayPagoSolicitado = pedidosDeMesa.some((p) => p.estado === 'pago_solicitado');
          const tieneEntregados = pedidosDeMesa.some((p) => ['entregado', 'recibido'].includes(p.estado));
          const tienePendientes = pedidosDeMesa.some((p) => ['pendiente', 'confirmado', 'en_preparacion', 'listo'].includes(p.estado));

          const pedidoPrincipal = pedidosDeMesa.find((p) => p.estado === 'pago_solicitado') || pedidosDeMesa[0] || null;

          const clienteNombre = mesa.cliente
            ? `${mesa.cliente.nombre || ''} ${mesa.cliente.apellido || ''}`.trim()
            : 'Cliente Anónimo';

          const subtotal = pedidosDeMesa.reduce((acc, p) => acc + parseFloat(p.total || 0), 0);
          const propinaPorcentaje = parseFloat(pedidoPrincipal?.propina || pedidoPrincipal?.propina_porcentaje || 0);
          const descuentoPorcentaje = parseFloat(pedidoPrincipal?.descuento_porcentaje || 0);
          const descuentoMonto = subtotal * (descuentoPorcentaje / 100);
          const subtotalConDescuento = Math.max(0, subtotal - descuentoMonto);
          const propinaMonto = parseFloat(pedidoPrincipal?.propina_monto || (subtotalConDescuento * (propinaPorcentaje / 100)) || 0);
          const totalFinal = pedidoPrincipal?.total_final
            ? parseFloat(pedidoPrincipal.total_final)
            : Math.max(0, subtotalConDescuento + propinaMonto);

          const todosLosItems = pedidosDeMesa.flatMap((p) => p.pedido_items || []);

          const details = todosLosItems.map((i) => {
            const prodObj = i.productos || i.producto || {};
            let precioUnit = parseFloat(i.precio_unitario || i.precio || prodObj.precio || 0);

            if (precioUnit === 0 && subtotal > 0 && todosLosItems.length === 1) {
              precioUnit = subtotal / (i.cantidad || 1);
            }

            const cant = i.cantidad || 1;
            const totalItem = precioUnit * cant;

            return {
              nombre: prodObj.nombre || i.producto_nombre || 'Producto',
              cantidad: cant,
              precio: precioUnit,
              totalItem: totalItem,
            };
          });

          if (descuentoMonto > 0 || descuentoPorcentaje > 0) {
            details.push({
              nombre: descuentoPorcentaje > 0 ? `🎮 Descuento Juego (${descuentoPorcentaje}%)` : '🎮 Descuento Juego',
              cantidad: 1,
              precio: -descuentoMonto,
              totalItem: -descuentoMonto,
              isDescuento: true,
            });
          }

          if (propinaMonto > 0 || propinaPorcentaje > 0) {
            details.push({
              nombre: propinaPorcentaje > 0 ? `🪙 Propina (${propinaPorcentaje}%)` : '🪙 Propina',
              cantidad: 1,
              precio: propinaMonto,
              totalItem: propinaMonto,
              isPropina: true,
            });
          }

          const itemsResumen = details
            .map((i) => {
              if (i.totalItem < 0) {
                return `${i.nombre} (-$${Math.abs(i.totalItem).toLocaleString('es-AR', { minimumFractionDigits: 2 })})`;
              }
              return i.totalItem > 0
                ? `${i.nombre} x${i.cantidad} ($${i.totalItem.toLocaleString('es-AR', { minimumFractionDigits: 2 })})`
                : `${i.nombre} x${i.cantidad}`;
            })
            .join(', ');

          const estadoMesaCobro = hayPagoSolicitado ? 'pago_solicitado' : 'entregado';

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
            isConfirmable: hayPagoSolicitado,
            estado_badge: hayPagoSolicitado
              ? '💳 Pago Solicitado por Cliente'
              : '⏳ Pedido Entregado - Esperando pago',
            items_resumen: itemsResumen || 'Sin consumos registrados',
            details,
            hora_asignacion: mesa.hora_asignacion,
          };
        })
        .filter(Boolean);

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
      const nombreMozo = user
        ? `${user.nombre || ''} ${user.apellido || ''}`.trim() || user.email?.split('@')[0] || 'Mozo'
        : 'Mozo';

      const res = await pagoService.confirmarCobroMozo({
        pedidoId: cobroItem.pedidoId,
        mesaId: cobroItem.mesaId,
        mesaNumero: cobroItem.mesaNumero,
        clienteId: cobroItem.clienteId,
        mozoNombre: nombreMozo,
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
