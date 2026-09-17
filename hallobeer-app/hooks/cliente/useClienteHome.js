import { useState, useEffect, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../auth';
import { useCart } from '../pedidos';
import { ModalApp, useModal } from '@/components/modals/modal';

import {
  agregarClienteAListaEspera,
  enviarNotificacion,
  confirmarRecepcionPedido,
  obtenerPedidoActualCliente,
  obtenerPedidoPorIdDB,
  rechazarRecepcionPedido,
  obtenerMesaOcupadaClienteDB,
  obtenerMesaPorQrDataDB,
  suscribirCambiosPedidosClienteDB,
  suscribirCambiosMesasClienteDB,
  removerSubscripcionDB,
} from '@/services';

export function useClienteHome() {
  const { user } = useAuth();
  const { mesaId, updateMesaId, clearMesa, mesaQrValidada, setMesaQrValidada } = useCart(); // ✅ Nueva verificación global de la mesa
  const { showSuccess, showAlert, showWarning, ModalComponent } = useModal();
  const [showQrModal, setShowQrModal] = useState(false);
  const [mesaActual, setMesaActual] = useState(null);
  const [pedidoActual, setPedidoActual] = useState(null);
  const [actualizandoPedido, setActualizandoPedido] = useState(false);
  const [respuestaPedidoEnviada, setRespuestaPedidoEnviada] = useState(null);

  const cargarPedidoActual = useCallback(async (idPedidoOverride) => {
    if (!user?.id) return;
    if (respuestaPedidoEnviada && !idPedidoOverride) return;

    if (idPedidoOverride) {
      const { data, error } = await obtenerPedidoPorIdDB(idPedidoOverride);
      if (!error && data) {
        setPedidoActual(data);
        return;
      }
    }

    const { pedido } = await obtenerPedidoActualCliente({ userId: user.id, mesaId: mesaId || undefined });
    setPedidoActual(pedido);
  }, [user?.id, mesaId, respuestaPedidoEnviada]);

  // Suscripción Realtime a Pedidos y Polling
  useEffect(() => {
    if (!user?.id) return;

    const channel = suscribirCambiosPedidosClienteDB(user.id, (nuevoPedido) => {
      if (nuevoPedido?.estado === "cancelado") {
        setMesaQrValidada(false)

        showWarning(
          "Pedido Rechazado",
          "Tu pedido fue rechazado. Para volver al menú y realizar cambios, por favor escaneá nuevamente el QR de tu mesa."
        )

      }
      if (!respuestaPedidoEnviada) {
        cargarPedidoActual(nuevoPedido.id);
      }
    });

    if (!respuestaPedidoEnviada) {
      cargarPedidoActual();
    }

    const intervalo = setInterval(() => {
      if (!respuestaPedidoEnviada) {
        cargarPedidoActual();
      }
    }, 10000);

    return () => {
      clearInterval(intervalo);
      removerSubscripcionDB(channel);
    };
  }, [user?.id, mesaId, respuestaPedidoEnviada, cargarPedidoActual]);

  // Suscripción Realtime a Mesas
  useEffect(() => {
    if (!user?.id) return;

    let activo = true;

    const obtenerMesaAsignada = async () => {
      try {
        const { ok, data, error } = await obtenerMesaOcupadaClienteDB(user.id);
        if (!ok) {
          console.error('Error buscando mesa asignada:', error);
          return;
        }

        if (!activo) return;

        if (data) {
          await updateMesaId(data.id, data.numero);
          setMesaActual(data.numero);
          setMesaQrValidada(false);
        } else {
          setMesaActual(null);
          setMesaQrValidada(false);
        }
      } catch (error) {
        console.error('Error obteniendo mesa asignada:', error);
      }
    };

    obtenerMesaAsignada();

    const channel = suscribirCambiosMesasClienteDB(user.id, async (payload) => {
      const nuevaMesa = payload.new;
      const viejaMesa = payload.old;

      if (
        nuevaMesa &&
        nuevaMesa.cliente_asignado_id === user.id &&
        nuevaMesa.estado === 'ocupada'
      ) {
        await updateMesaId(nuevaMesa.id, nuevaMesa.numero);
        setMesaActual(nuevaMesa.numero);
        setMesaQrValidada(false);

        showSuccess(
          '🪑 ¡Mesa asignada!',
          `Te asignaron la Mesa #${nuevaMesa.numero}. Ahora acercate a tu mesa y escaneá su código QR para acceder al menú.`
        );
        return;
      }

      if (
        viejaMesa &&
        viejaMesa.cliente_asignado_id === user.id &&
        (nuevaMesa.cliente_asignado_id !== user.id || nuevaMesa.estado !== 'ocupada')
      ) {
        await clearMesa();
        setMesaActual(null);
        setMesaQrValidada(false);
        setPedidoActual(null);
        setRespuestaPedidoEnviada(null);

        showAlert(
          'Mesa liberada',
          'La mesa fue liberada por el metre y ya no tenés acceso al menú.'
        );
      }
    });

    return () => {
      activo = false;
      removerSubscripcionDB(channel);
    };
  }, [user?.id]);

  const manejarRespuestaPedido = async (tipo) => {
    if (!pedidoActual?.id) return;

    setActualizandoPedido(true);

    const accion = tipo === 'confirmado'
      ? confirmarRecepcionPedido({ pedidoId: pedidoActual.id })
      : rechazarRecepcionPedido({ pedidoId: pedidoActual.id });

    const resultado = await accion;
    setActualizandoPedido(false);

    if (resultado?.success) {
      const nuevoEstado = tipo === 'confirmado' ? 'confirmado' : 'cancelado';
      setRespuestaPedidoEnviada(nuevoEstado);
      setPedidoActual((prev) => (prev ? { ...prev, estado: nuevoEstado } : prev));

      if (tipo === 'rechazado') {
        setMesaQrValidada(false)
      }

      const mensaje = tipo === 'confirmado'
        ? 'Pedido confirmado correctamente.'
        : 'Se registró que el pedido no llegó a destino.';

      showSuccess('Estado actualizado', mensaje);
      return;
    }

    showAlert('Error', resultado?.error || 'No se pudo actualizar el estado del pedido.');
  };

  const handleScanQr = async (data) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      const qrData = typeof data === 'string' ? JSON.parse(data) : data;

      // QR DE ENTRADA AL LOCAL
      if (
        qrData?.tipo === 'entrada' ||
        qrData?.tipo === 'ingreso' ||
        qrData?.tipo === 'bar'
      ) {
        setShowQrModal(false);

        const { ok, data: mesaAsignada, error: mesaError } = await obtenerMesaOcupadaClienteDB(user.id);
        if (!ok) {
          showAlert('Error', 'No se pudo verificar si ya tenés una mesa asignada.');
          return;
        }

        if (mesaAsignada) {
          await updateMesaId(mesaAsignada.id, mesaAsignada.numero);
          setMesaActual(mesaAsignada.numero);

          showAlert(
            '🪑 Ya tenés una mesa asignada',
            `Ya tenés asignada la Mesa #${mesaAsignada.numero}. No necesitás volver a ingresar a la lista de espera.`,
            { acceptText: 'Entendido' }
          );
          return;
        }

        const res = await agregarClienteAListaEspera(user.id, 1);
        if (res.ok) {
          await enviarNotificacion({
            destinatarios: ["metre"],
            titulo: "📋 Nuevo cliente en espera",
            mensaje: `${user.nombre || 'Un cliente'} se ha anotado en la lista de espera.`
          });

          showSuccess(
            '¡Lista de Espera!',
            'Te has anotado en la lista de espera. El metre te asignará una mesa pronto.'
          );
        } else {
          showAlert('Aviso', res.error || 'No se pudo anotar en la lista de espera.');
        }

        return;
      }

      // QR DE MESA
      if (qrData?.tipo !== 'mesa') {
        showAlert('QR inválido', 'El código no corresponde a una mesa.');
        return;
      }

      const mesaNumeroQr = Number(qrData.mesaNumero);
      if (!mesaNumeroQr) {
        showAlert('QR inválido', 'El código no contiene un número de mesa válido.');
        return;
      }

      const { ok, data: mesa, error } = await obtenerMesaPorQrDataDB({
        mesaId: qrData.mesaId,
        mesaNumero: mesaNumeroQr,
      });

      if (!ok) throw new Error(error);

      if (!mesa) {
        showAlert('Mesa no encontrada', `No se encontró la Mesa #${mesaNumeroQr}.`);
        return;
      }

      if (mesa.cliente_asignado_id !== user.id) {
        showAlert('Mesa no asignada', `La Mesa #${mesa.numero} no está asignada a tu usuario.`);
        return;
      }

      if (mesa.estado !== 'ocupada') {
        showAlert('Mesa no disponible', `La Mesa #${mesa.numero} ya no está activa para tu pedido.`);
        return;
      }

      await updateMesaId(mesa.id, mesa.numero);
      setMesaActual(mesa.numero);
      setMesaQrValidada(true);
      setShowQrModal(false);

      showSuccess(
        '¡Mesa confirmada!',
        `Estás en la Mesa #${mesa.numero}. Ya podés realizar tus pedidos.`
      );
    } catch (error) {
      console.error('❌ Error procesando QR:', error);
      showAlert('QR inválido', 'No se pudo interpretar el código QR.');
    }
  };

  const respuestaClienteRegistrada = ['confirmado', 'cancelado'].includes(respuestaPedidoEnviada);
  const estadosPedidoVisibles = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'cancelado'];
  const mostrarCardPedido = pedidoActual && estadosPedidoVisibles.includes(pedidoActual.estado);
  const mostrarBotonesConfirmacion = pedidoActual?.estado === 'entregado' && !respuestaClienteRegistrada;

  return {
    mesaActual,
    mesaQrValidada,
    pedidoActual,
    actualizandoPedido,
    showQrModal,
    setShowQrModal,
    mostrarCardPedido,
    mostrarBotonesConfirmacion,
    respuestaClienteRegistrada,
    manejarRespuestaPedido,
    handleScanQr,
    ModalComponent,
    showAlert,
  };
}
