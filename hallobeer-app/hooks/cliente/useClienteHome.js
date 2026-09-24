import { useState, useEffect, useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../auth';
import { useCart } from '../pedidos';
import { ModalApp, useModal } from '@/components/modals/modal';
import { useRouter } from 'expo-router';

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
  solicitarCuentaCliente,
} from '@/services';

export function useClienteHome() {
  const router = useRouter();
  const { user } = useAuth();
  const { mesaId, updateMesaId, clearMesa, mesaQrValidada, setMesaQrValidada, loadRejectedPedido, isCartLoading } = useCart();
  const { showSuccess, showAlert, showWarning, ModalComponent } = useModal();
  const [showQrModal, setShowQrModal] = useState(false);
  const [mesaActual, setMesaActual] = useState(null);
  const [pedidoActual, setPedidoActual] = useState(null);
  const [actualizandoPedido, setActualizandoPedido] = useState(null);
  const [respuestaPedidoEnviada, setRespuestaPedidoEnviada] = useState(null);
  const respuestaEnviadaRef = useRef(null);
  const pedidoNotificadoRef = useRef(null);
  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [showPropinaModal, setShowPropinaModal] = useState(false);
  const [showCuentaModal, setShowCuentaModal] = useState(false);
  const [propinaSeleccionada, setPropinaSeleccionada] = useState(null);
  const [propinaEscaneada, setPropinaEscaneada] = useState(false);
  const [enviandoPago, setEnviandoPago] = useState(false);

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
      if (
        (nuevoPedido?.estado === "cancelado" || nuevoPedido?.estado === "rechazado") &&
        respuestaEnviadaRef.current !== nuevoPedido.estado &&
        pedidoNotificadoRef.current !== nuevoPedido.id
      ) {
        pedidoNotificadoRef.current = nuevoPedido.id;

        const esRechazo = nuevoPedido.estado === 'rechazado';

        showWarning(
          esRechazo ? "Pedido Rechazado" : "Pedido Cancelado",
          esRechazo
            ? "Tu pedido fue rechazado. Podés ir al detalle del pedido para modificarlo y volver a enviarlo."
            : "Tu pedido fue cancelado."
        );
      }
      if (!respuestaEnviadaRef.current) {
        cargarPedidoActual(nuevoPedido.id);
      }
    });

    if (!respuestaEnviadaRef.current) {
      cargarPedidoActual();
    }

    const intervalo = setInterval(() => {
      if (!respuestaEnviadaRef.current) {
        cargarPedidoActual();
      }
    }, 10000);

    return () => {
      clearInterval(intervalo);
      removerSubscripcionDB(channel);
    };
  }, [user?.id, mesaId, cargarPedidoActual]);

  // Suscripción Realtime a Mesas
  useEffect(() => {
    if (!user?.id || isCartLoading) return;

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
          const isSameMesa = mesaId === data.id;
          await updateMesaId(data.id, data.numero);
          setMesaActual(data.numero);
          if (!isSameMesa) {
            setMesaQrValidada(false);
          }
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
        const isSameMesa = mesaId === nuevaMesa.id;
        await updateMesaId(nuevaMesa.id, nuevaMesa.numero);
        setMesaActual(nuevaMesa.numero);

        if (!isSameMesa) {
          setMesaQrValidada(false);
          showSuccess(
            '🪑 ¡Mesa asignada!',
            `Te asignaron la Mesa #${nuevaMesa.numero}. Ahora acercate a tu mesa y escaneá su código QR para acceder al menú.`
          );
        }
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
        setPropinaEscaneada(false);
        setPropinaSeleccionada(null);
        setRespuestaPedidoEnviada(null);
        respuestaEnviadaRef.current = null;
        pedidoNotificadoRef.current = null;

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
  }, [user?.id, isCartLoading, mesaId]);

  const manejarRespuestaPedido = async (tipo) => {
    if (!pedidoActual?.id) return;

    setActualizandoPedido(tipo);

    // Anotamos instantáneamente qué hicimos para bloquear el evento realtime
    const nuevoEstado = tipo === 'confirmado' ? 'recibido' : 'cancelado';
    respuestaEnviadaRef.current = nuevoEstado;

    const accion = tipo === 'confirmado'
      ? confirmarRecepcionPedido({ pedidoId: pedidoActual.id })
      : rechazarRecepcionPedido({ pedidoId: pedidoActual.id });

    const resultado = await accion;
    setActualizandoPedido(null);

    // Cerramos el modal de detalles
    setShowDetalleModal(false);

    if (resultado?.success) {
      setRespuestaPedidoEnviada(nuevoEstado);
      setPedidoActual((prev) => (prev ? { ...prev, estado: nuevoEstado } : prev));

      const mensaje = tipo === 'confirmado'
        ? 'Pedido confirmado correctamente.'
        : 'Se registró que el pedido no llegó a destino.';

      showSuccess('Estado actualizado', mensaje);
      return;
    }

    // Si hubo error, revertimos la memoria
    respuestaEnviadaRef.current = null;
    showAlert('Error', resultado?.error || 'No se pudo actualizar el estado del pedido.');
  };

  const handleModificarPedido = () => {
    if (!pedidoActual) return;

    // 1. Cerramos el modal
    setShowDetalleModal(false);

    // 2. Cargamos los productos rechazados directamente al Carrito
    const productosParaCarrito = pedidoActual.pedido_items?.map(item => ({
      ...item.productos,
      cantidad: item.cantidad
    })) || [];

    loadRejectedPedido(pedidoActual.id, productosParaCarrito);

    // 3. Avisamos y lo mandamos al menú DESPUÉS de que toque el botón
    showSuccess(
      'Modificando pedido',
      'Cargamos los productos en tu carrito. Cambiá lo que necesites y volvé a enviarlo.',
      () => {
        router.push('/(cliente)/cliente_home/menu');
      }
    );
  };


  const handleScanQr = async (data) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      let qrData = null;
      const rawString = typeof data === 'string' ? data : JSON.stringify(data);

      if (typeof data === 'object' && data !== null) {
        qrData = data;
      } else if (typeof data === 'string') {
        try {
          const cleaned = data.replace(/\\/g, '');
          qrData = JSON.parse(cleaned);
        } catch (e) {
          qrData = null;
        }
      }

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

      // QR DE PROPINA (0%, 5%, 10%, 15%, 20%)
      let isPropinaQR = false;
      let pctPropina = 10;

      if (qrData?.tipo === 'propina') {
        isPropinaQR = true;
        pctPropina = parseInt(qrData.porcentaje ?? 10, 10);
      } else if (typeof rawString === 'string' && rawString.toLowerCase().includes('propina')) {
        isPropinaQR = true;
        const match = rawString.match(/\d+/);
        if (match) pctPropina = parseInt(match[0], 10);
      }

      if (isPropinaQR) {
        setShowQrModal(false);

        // Validar que el cliente tenga un pedido en curso listo para pagar
        const estadosValidosPago = ['recibido', 'entregado', 'pago_solicitado'];
        if (!pedidoActual || !estadosValidosPago.includes(pedidoActual.estado)) {
          showAlert(
            'Sin pedido para pagar',
            'Para escanear el QR de propina necesitás tener un pedido recibido listo para pedir la cuenta.'
          );
          return;
        }

        setPropinaSeleccionada(pctPropina);
        setPropinaEscaneada(true);
        showSuccess(
          `✨ Propina del ${pctPropina}% seleccionada`,
          'La propina fue asignada a tu pedido. Se abrirá el detalle de tu cuenta para abonar.'
        );
        setShowCuentaModal(true);
        return;
      }

      // QR DE MESA
      if (qrData?.tipo !== 'mesa') {
        showAlert('QR inválido', 'El código no corresponde a una mesa ni propina.');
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

  const handleBypassMenuDev = async () => {
    if (!__DEV__) return;
    try {
      const mockMesaId = 'c5db1323-9df1-4793-ae6e-561fa5c0957b';
      await updateMesaId(mockMesaId, 1);
      setMesaActual(1);
      setMesaQrValidada(true);
      showSuccess(
        '⚡ [DEV] Mesa simulada',
        'Se validó la Mesa #1 para desarrollo. Redirigiendo al menú...'
      );
      router.push('/(cliente)/cliente_home/menu');
    } catch (err) {
      console.error('Error en bypass DEV:', err);
    }
  };

  const handlePedirCuenta = () => {
    setShowDetalleModal(false);

    if (!propinaEscaneada && propinaSeleccionada === null) {
      showAlert(
        '📷 Escaneá el QR de Propina',
        'Para pedir la cuenta primero debés escanear el QR de propina que te trajo el mozo a la mesa (0%, 5%, 10%, 15% o 20%).',
        {
          acceptText: 'Escanear QR',
          onAccept: () => setShowQrModal(true),
        }
      );
      return;
    }

    setShowCuentaModal(true);
  };

  const handleSeleccionarPropina = (pct) => {
    setPropinaSeleccionada(pct);
    setShowPropinaModal(false);
    setShowCuentaModal(true);
  };

  const handleConfirmarPago = async (pct) => {
    if (!pedidoActual?.id) return;
    try {
      setEnviandoPago(true);
      const res = await solicitarCuentaCliente({
        pedidoId: pedidoActual.id,
        mesaId: mesaId || pedidoActual.mesa_id,
        mesaNumero: mesaActual || pedidoActual.mesa_numero,
        propinaPorcentaje: pct !== undefined ? pct : propinaSeleccionada,
        clienteNombre: user?.nombre || 'Cliente',
      });

      if (!res.success) throw new Error(res.error);

      setShowCuentaModal(false);
      await cargarPedidoActual(pedidoActual.id);
      showSuccess(
        '💳 Solicitud de Pago Enviada',
        'Tu solicitud de pago fue enviada al mozo. Por favor aguardá la confirmación.'
      );
    } catch (error) {
      console.error('Error al confirmar pago:', error);
      showAlert('Error', error.message || 'No se pudo enviar la solicitud de pago');
    } finally {
      setEnviandoPago(false);
    }
  };


  const tienePedidoPendiente = pedidoActual?.estado === 'pendiente';

  const respuestaClienteRegistrada = ['recibido', 'cancelado'].includes(respuestaPedidoEnviada);
  const estadosPedidoVisibles = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'recibido', 'pago_solicitado', 'pagado', 'cancelado', 'rechazado'];
  const mostrarCardPedido = pedidoActual && estadosPedidoVisibles.includes(pedidoActual.estado);
  const mostrarBotonesConfirmacion = pedidoActual?.estado === 'entregado' && !respuestaClienteRegistrada;

  return {
    mesaActual,
    mesaQrValidada,
    pedidoActual,
    tienePedidoPendiente,
    actualizandoPedido,
    showQrModal,
    setShowQrModal,
    mostrarCardPedido,
    mostrarBotonesConfirmacion,
    respuestaClienteRegistrada,
    manejarRespuestaPedido,
    handleScanQr,
    handleBypassMenuDev,
    ModalComponent,
    showAlert,
    showDetalleModal,
    setShowDetalleModal,
    handleModificarPedido,
    showPropinaModal,
    setShowPropinaModal,
    showCuentaModal,
    setShowCuentaModal,
    propinaSeleccionada,
    enviandoPago,
    handlePedirCuenta,
    handleSeleccionarPropina,
    handleConfirmarPago,
  };
}
