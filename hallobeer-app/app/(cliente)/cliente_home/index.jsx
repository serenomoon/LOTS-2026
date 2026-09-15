import { useState, useEffect } from 'react';
import { View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { TextApp, CustomButton, HeaderBar, QrScannerModal, useModal } from '@/components';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCart } from '@/hooks';
import { useAuth } from '@/hooks';
import { supabase } from '@/lib/supabase';
import { agregarClienteAListaEspera, enviarNotificacion } from '@/services';
import { confirmarRecepcionPedido, obtenerPedidoActualCliente, rechazarRecepcionPedido } from '@/services';

const obtenerEstadoPedido = (estado) => {
  const mapa = {
    pendiente: 'Pendiente',
    confirmado: 'Pedido confirmado',
    listo: 'Listo para entregar',
    entregado: 'Pedido entregado',
    cancelado: 'Pedido rechazado',
    en_preparacion: 'En preparación',
  };

  return mapa[estado] || 'En revisión';
};
export default function ClienteHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [showQrModal, setShowQrModal] = useState(false);
  const [mesaActual, setMesaActual] = useState(null);
  const [mesaQrValidada, setMesaQrValidada] = useState(false);
  const [pedidoActual, setPedidoActual] = useState(null);
  const [actualizandoPedido, setActualizandoPedido] = useState(false);
  const [respuestaPedidoEnviada, setRespuestaPedidoEnviada] = useState(null);
  const { mesaId, mesaNumero, updateMesaId, clearMesa } = useCart();

  const { showSuccess, showAlert, ModalComponent } = useModal();

  const cargarPedidoActual = async (idPedidoOverride) => {
    if (!user?.id) return;
    if (respuestaPedidoEnviada && !idPedidoOverride) return;

    if (idPedidoOverride) {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, pedido_items:pedido_items(cantidad, productos:producto_id(id, nombre, tipo))')
        .eq('id', idPedidoOverride)
        .maybeSingle();

      if (!error && data) {
        setPedidoActual(data);
        return;
      }
    }

    const { pedido } = await obtenerPedidoActualCliente({ userId: user.id, mesaId: mesaId || undefined });
    setPedidoActual(pedido);
  };

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`pedido-cliente-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pedidos',
        },
        (payload) => {
          const nuevoPedido = payload.new || payload.old;
          if (!nuevoPedido) return;

          const esPedidoDelCliente = nuevoPedido.cliente_registrado_id === user.id;
          if (!esPedidoDelCliente) return;

          if (!respuestaPedidoEnviada) {
            cargarPedidoActual(nuevoPedido.id);
          }
        }
      )
      .subscribe();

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
      supabase.removeChannel(channel);
    };
  }, [user?.id, mesaId, respuestaPedidoEnviada]);


  // useEffect(() => {
  //   if (!user?.id) return;

  //   let activo = true;

  //   const obtenerMesaAsignada = async () => {
  //     try {
  //       const { data, error } = await supabase
  //         .from('mesas')
  //         .select('id, numero, estado, cliente_asignado_id')
  //         .eq('cliente_asignado_id', user.id)
  //         .eq('estado', 'ocupada')
  //         .maybeSingle();

  //       if (error) {
  //         console.error('Error buscando mesa asignada:', error);
  //         return;
  //       }

  //       if (!activo) return;

  //       if (data) {
  //         console.log('🪑 Mesa asignada encontrada:', data);

  //         await updateMesaId(data.id, data.numero);

  //         setMesaActual(data.numero);
  //         setMesaQrValidada(false);
  //       } else {
  //         setMesaActual(null);
  //         setMesaQrValidada(false);
  //       }
  //     } catch (error) {
  //       console.error('Error obteniendo mesa asignada:', error);
  //     }
  //   };

  //   obtenerMesaAsignada();

  //   const channel = supabase
  //     .channel(`mesas-cliente-${user.id}`)
  //     .on(
  //       'postgres_changes',
  //       {
  //         event: '*',
  //         schema: 'public',
  //         table: 'mesas',
  //       },
  //       async (payload) => {
  //         const nuevaMesa = payload.new;
  //         const viejaMesa = payload.old;

  //         console.log('📡 Cambio en mesas:', payload);

  //         // Mesa asignada a este cliente
  //         if (
  //           nuevaMesa &&
  //           nuevaMesa.cliente_asignado_id === user.id &&
  //           nuevaMesa.estado === 'ocupada'
  //         ) {
  //           console.log('✅ Mesa asignada al cliente:', nuevaMesa);

  //           setMesaActual(nuevaMesa.numero);
  //           setMesaQrValidada(false);

  //           showSuccess(
  //             '🪑 ¡Mesa asignada!',
  //             `Te asignaron la Mesa #${nuevaMesa.numero}. Ahora acercate a tu mesa y escaneá su código QR para acceder al menú.`
  //           );

  //           return;
  //         }

  //         // Mesa liberada que pertenecía al cliente
  //         if (
  //           viejaMesa &&
  //           viejaMesa.cliente_asignado_id === user.id &&
  //           (!nuevaMesa ||
  //             nuevaMesa.cliente_asignado_id !== user.id ||
  //             nuevaMesa.estado !== 'ocupada')
  //         ) {
  //           console.log('🚪 Mesa liberada:', viejaMesa);

  //           await clearMesa();

  //           setMesaActual(null);
  //           setPedidoActual(null);
  //           setRespuestaPedidoEnviada(null);

  //           showAlert(
  //             'Mesa liberada',
  //             'La mesa fue liberada por el metre y ya no tenés acceso al menú.'
  //           );
  //         }
  //       }
  //     )
  //     .subscribe((status) => {
  //       console.log('📡 Realtime mesas:', status);
  //     });

  //   return () => {
  //     activo = false;
  //     supabase.removeChannel(channel);
  //   };
  // }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    let activo = true;

    const obtenerMesaAsignada = async () => {
      try {
        const { data, error } = await supabase
          .from('mesas')
          .select('id, numero, estado, cliente_asignado_id')
          .eq('cliente_asignado_id', user.id)
          .eq('estado', 'ocupada')
          .eq('activa', true)
          .maybeSingle();

        if (error) {
          console.error('Error buscando mesa asignada:', error);
          return;
        }

        if (!activo) return;

        if (data) {
          console.log('🪑 Mesa asignada encontrada:', data);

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

    const channel = supabase
      .channel(`mesas-cliente-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'mesas',
        },
        async (payload) => {
          const nuevaMesa = payload.new;
          const viejaMesa = payload.old;

          console.log('📡 CAMBIO REALTIME EN MESA');
          console.log('ANTES:', viejaMesa);
          console.log('DESPUÉS:', nuevaMesa);

          // ==========================================
          // MESA ASIGNADA AL CLIENTE
          // ==========================================

          if (
            nuevaMesa &&
            nuevaMesa.cliente_asignado_id === user.id &&
            nuevaMesa.estado === 'ocupada'
          ) {
            console.log('✅ Mesa asignada al cliente:', nuevaMesa);

            await updateMesaId(
              nuevaMesa.id,
              nuevaMesa.numero
            );

            setMesaActual(nuevaMesa.numero);
            setMesaQrValidada(false);

            showSuccess(
              '🪑 ¡Mesa asignada!',
              `Te asignaron la Mesa #${nuevaMesa.numero}. Ahora acercate a tu mesa y escaneá su código QR para acceder al menú.`
            );

            return;
          }

          // ==========================================
          // MESA LIBERADA
          // ==========================================

          if (
            viejaMesa &&
            viejaMesa.cliente_asignado_id === user.id &&
            (
              nuevaMesa.cliente_asignado_id !== user.id ||
              nuevaMesa.estado !== 'ocupada'
            )
          ) {
            console.log('🚪 Mesa liberada:', viejaMesa);
            console.log('🆕 Nuevo estado:', nuevaMesa);

            await clearMesa();

            setMesaActual(null);
            setMesaQrValidada(false);
            setPedidoActual(null);
            setRespuestaPedidoEnviada(null);

            showAlert(
              'Mesa liberada',
              'La mesa fue liberada por el metre y ya no tenés acceso al menú.'
            );

            return;
          }
        }
      )
      .subscribe((status) => {
        console.log('📡 Realtime mesas:', status);
      });

    return () => {
      activo = false;
      supabase.removeChannel(channel);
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

      const mensaje = tipo === 'confirmado'
        ? 'Pedido confirmado correctamente.'
        : 'Se registró que el pedido no llegó a destino.';

      showSuccess('Estado actualizado', mensaje);
      return;
    }

    showAlert('Error', resultado?.error || 'No se pudo actualizar el estado del pedido.');
  };

  const respuestaClienteRegistrada = ['confirmado', 'cancelado'].includes(respuestaPedidoEnviada);
  const estadosPedidoVisibles = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'cancelado'];
  const mostrarCardPedido = pedidoActual && estadosPedidoVisibles.includes(pedidoActual.estado);
  const mostrarBotonesConfirmacion = pedidoActual?.estado === 'entregado' && !respuestaClienteRegistrada;
  const pedidoFinalizado = respuestaClienteRegistrada;
  const tituloPedido = pedidoFinalizado ? 'Pedido finalizado' : 'Pedido en curso';

  // const handleScanQr = async (data) => {
  //   Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

  //   const dataString = typeof data === 'string' ? data.toLowerCase() : JSON.stringify(data).toLowerCase();

  //   // Verificamos si es un QR de entrada antes de intentar parsear como JSON
  //   if (dataString.includes('entrada') || dataString.includes('ingreso') || dataString.includes('bar')) {
  //     setShowQrModal(false);
  //     const res = await agregarClienteAListaEspera(user.id, 1);
  //     if (res.ok) {
  //       await enviarNotificacion({
  //         destinatarios: ["metre"],
  //         titulo: "📋 Nuevo cliente en espera",
  //         mensaje: `${user.nombre || 'Un cliente'} se ha anotado en la lista de espera.`
  //       });
  //       showSuccess(
  //         '¡Lista de Espera!',
  //         'Te has anotado en la lista de espera. El metre te asignará una mesa pronto.'
  //       );
  //     } else {
  //       showAlert('Aviso', res.error || 'No se pudo anotar en la lista de espera.');
  //     }
  //     return;
  //   }

  //   try {
  //     const qrData = typeof data === 'string' ? JSON.parse(data) : data;
  //     // return console.log(qrData?.mesaNumero, mesaActual);
  //     if (qrData?.mesaNumero == mesaActual) {
  //       if (qrData?.mesaId || qrData?.mesaNumero || qrData?.id) {
  //         const mesaIdFromQr = qrData.mesaId || qrData.id || null;
  //         const mesaNumeroFromQr = qrData.mesaNumero || qrData.numero || qrData.mesa || null;
  //         updateMesaId(mesaIdFromQr, mesaNumeroFromQr);
  //         setMesaActual(mesaNumeroFromQr || mesaNumero || null);
  //         showSuccess(
  //           '¡Mesa Escaneada!',
  //           `Ingresaste correctamente a la Mesa #${mesaNumeroFromQr || mesaActual || 'asignada'}. Ahora podés hacer tus pedidos.`
  //         );
  //         return;
  //       }
  //     } else {
  //       showAlert('Aviso', 'Esta mesa no se le ha asignado.');
  //       return;
  //     }
  //   } catch (error) {
  //     // fallback para QR simple de número o texto
  //   }

  //   if (data.includes('mesa') || data.includes('Mesa') || !isNaN(data)) {
  //     const numero = data.replace(/\D/g, '') || '4';
  //     const idFallback = mesaId || data;
  //     updateMesaId(idFallback, numero);
  //     setMesaActual(numero);
  //     showSuccess(
  //       '¡Mesa Escaneada!',
  //       `Ingresaste correctamente a la Mesa #${numero}. Ahora podés hacer tus pedidos.`
  //     );
  //   } else {
  //     showAlert('Código QR Registrado', `Escaneaste: ${data}`);
  //   }
  // };
  const handleScanQr = async (data) => {
    Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    );

    try {
      const qrData =
        typeof data === 'string'
          ? JSON.parse(data)
          : data;

      console.log('📱 QR recibido:', qrData);

      // ==========================================
      // QR DE ENTRADA AL LOCAL
      // ==========================================
      if (
        qrData?.tipo === 'entrada' ||
        qrData?.tipo === 'ingreso' ||
        qrData?.tipo === 'bar'
      ) {
        setShowQrModal(false);

        // Primero verificar si el cliente YA tiene una mesa asignada
        const { data: mesaAsignada, error: mesaError } = await supabase
          .from('mesas')
          .select('id, numero, estado, cliente_asignado_id')
          .eq('cliente_asignado_id', user.id)
          .eq('estado', 'ocupada')
          .eq('activa', true)
          .maybeSingle();

        if (mesaError) {
          console.error(
            '❌ Error verificando mesa asignada:',
            mesaError
          );

          showAlert(
            'Error',
            'No se pudo verificar si ya tenés una mesa asignada.'
          );

          return;
        }

        // El cliente YA tiene una mesa
        if (mesaAsignada) {
          console.log(
            '🪑 El cliente ya tiene una mesa:',
            mesaAsignada
          );

          // Opcional: sincronizar la mesa con el carrito/contexto
          await updateMesaId(
            mesaAsignada.id,
            mesaAsignada.numero
          );

          setMesaActual(mesaAsignada.numero);

          showAlert(
            '🪑 Ya tenés una mesa asignada',
            `Ya tenés asignada la Mesa #${mesaAsignada.numero}. No necesitás volver a ingresar a la lista de espera.`,
            {
              acceptText: 'Entendido',
            }
          );

          return;
        }

        // ==========================================
        // NO TIENE MESA → AGREGAR A LISTA DE ESPERA
        // ==========================================

        const res = await agregarClienteAListaEspera(
          user.id,
          1
        );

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
          showAlert(
            'Aviso',
            res.error || 'No se pudo anotar en la lista de espera.'
          );
        }

        return;
      }

      // ==========================================
      // QR DE MESA
      // ==========================================

      if (qrData?.tipo !== 'mesa') {
        showAlert(
          'QR inválido',
          'El código no corresponde a una mesa.'
        );
        return;
      }

      const mesaNumeroQr = Number(qrData.mesaNumero);

      if (!mesaNumeroQr) {
        showAlert(
          'QR inválido',
          'El código no contiene un número de mesa válido.'
        );
        return;
      }

      console.log(
        '🔎 Buscando mesa número:',
        mesaNumeroQr
      );

      let queryMesa = supabase
        .from('mesas')
        .select('id, numero, estado, cliente_asignado_id');

      if (qrData.mesaId) {
        queryMesa = queryMesa.eq('id', qrData.mesaId);
      } else {
        queryMesa = queryMesa.eq('numero', mesaNumeroQr).eq('activa', true);
      }

      const { data: mesa, error } = await queryMesa.maybeSingle();

      if (error) {
        console.error(
          '❌ Error buscando mesa:',
          error
        );

        throw error;
      }

      if (!mesa) {
        console.log(
          '❌ No existe la mesa:',
          mesaNumeroQr
        );

        showAlert(
          'Mesa no encontrada',
          `No se encontró la Mesa #${mesaNumeroQr}.`
        );

        return;
      }

      console.log(
        '🪑 Mesa encontrada:',
        mesa
      );

      // ==========================================
      // VERIFICAR PROPIETARIO DE LA MESA
      // ==========================================

      if (mesa.cliente_asignado_id !== user.id) {
        console.log(
          '🚫 Mesa pertenece a otro usuario:',
          mesa.cliente_asignado_id
        );

        showAlert(
          'Mesa no asignada',
          `La Mesa #${mesa.numero} no está asignada a tu usuario.`
        );

        return;
      }

      // ==========================================
      // VERIFICAR ESTADO
      // ==========================================

      if (mesa.estado !== 'ocupada') {
        showAlert(
          'Mesa no disponible',
          `La Mesa #${mesa.numero} ya no está activa para tu pedido.`
        );

        return;
      }

      console.log(
        '✅ Mesa válida para el cliente:',
        mesa
      );

      // ==========================================
      // GUARDAR MESA
      // ==========================================

      await updateMesaId(
        mesa.id,
        mesa.numero
      );

      setMesaActual(mesa.numero);
      setMesaQrValidada(true);
      setShowQrModal(false);

      showSuccess(
        '¡Mesa confirmada!',
        `Estás en la Mesa #${mesa.numero}. Ya podés realizar tus pedidos.`
      );

    } catch (error) {
      console.error(
        '❌ Error procesando QR:',
        error
      );

      showAlert(
        'QR inválido',
        'No se pudo interpretar el código QR.'
      );
    }
  };


  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        {/* BANNER BIENVENIDA */}
        <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-5 mb-5 shadow-lg">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-2xl font-bold text-bone-100 font-display flex-1">
              ¡Bienvenido a HalloBeer! 🍺
            </Text>
            {mesaActual ? (
              <View className="bg-accent-500/20 border border-accent-400 px-3 py-1 rounded-full">
                <Text className="text-xs font-bold text-accent-400">Mesa #{mesaActual}</Text>
              </View>
            ) : (
              <View className="bg-primary-800 px-2.5 py-1 rounded-full border border-primary-500/30">
                <Text className="text-xs text-primary-300 font-medium">Sin Mesa</Text>
              </View>
            )}
          </View>
          <TextApp className="text-xs text-primary-300 mb-4 leading-relaxed">
            {mesaActual
              ? `Estás sentado en la Mesa #${mesaActual}. Escaneá el menú digital para armar tu pedido o divertite con los juegos.`
              : 'Escaneá el código QR de tu mesa o el de ingreso al bar para comenzar tu experiencia.'}
          </TextApp>

          {/* BOTÓN PRINCIPAL SCANNER QR */}
          <CustomButton
            icon="📷"
            textContent={mesaActual ? `Escanear otro QR` : 'Escanear QR de Mesa / Bar'}
            variant="primary"
            size="lg"
            containerClassName="w-full shadow-xl"
            onPress={() => setShowQrModal(true)}
          />
        </View>

        {mostrarCardPedido && (
          <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-4 mb-5 shadow-lg">
            <View className="flex-row items-center justify-between mb-2">
              <TextApp className="text-lg font-bold text-bone-100">{tituloPedido}</TextApp>
              <View className="bg-primary-800 border border-primary-400/40 px-2 py-1 rounded-full">
                <TextApp className="text-[10px] font-bold text-accent-400">#{pedidoActual.id.slice(0, 8)}</TextApp>
              </View>
            </View>

            <TextApp className="text-sm text-primary-200 mb-2">
              Mesa #{mesaActual || pedidoActual.mesa_numero || 'Asignada'}
            </TextApp>

            <TextApp className="text-xs text-bone-200 mb-2">
              {pedidoActual.pedido_items?.map((item) => `${item.cantidad}x ${item.productos?.nombre || 'Producto'}`).join(', ') || 'Detalle del pedido'}
            </TextApp>

            <View className="flex-row items-center justify-between mb-3">
              <TextApp className="text-xs text-primary-300">Estado:</TextApp>
              <TextApp className="text-xs font-bold text-accent-400">
                {obtenerEstadoPedido(pedidoActual.estado)}
              </TextApp>
            </View>

            {mostrarBotonesConfirmacion && (
              <View className="flex-row gap-2 mt-2">
                <CustomButton
                  textContent="Confirmar"
                  variant="primary"
                  size="sm"
                  containerClassName="flex-1"
                  onPress={() => manejarRespuestaPedido('confirmado')}
                  loading={actualizandoPedido}
                />
                <CustomButton
                  textContent="Rechazado"
                  variant="danger"
                  size="sm"
                  containerClassName="flex-1"
                  onPress={() => manejarRespuestaPedido('rechazado')}
                  loading={actualizandoPedido}
                />
              </View>
            )}
          </View>
        )}

        {/* SECCIÓN DE ACCIONES RÁPIDAS */}
        <TextApp className="text-lg font-bold text-bone-100 mb-3">Acciones Rápidas</TextApp>

        <View className="flex-row gap-3 mb-3">
          {/* BOTÓN VER MENÚ */}
          <TouchableOpacity
            onPress={() => {
              if (mesaQrValidada) {
                router.push('/(cliente)/cliente_home/menu');
              } else {
                showAlert(
                  'Menú Digital',
                  mesaActual
                    ? `Te asignaron la Mesa #${mesaActual}. Para acceder al menú, primero escaneá el QR de tu mesa.`
                    : 'Primero necesitás que te asignen una mesa y luego escanear su código QR.'
                );
              }
            }}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">📖</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Menú Digital</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Comidas y Bebidas</TextApp>
          </TouchableOpacity>

          {/* BOTÓN VER JUEGOS */}
          <TouchableOpacity
            onPress={() => showAlert('Juegos del Bar', 'Próximamente podrás participar por descuentos y consumiciones gratis.')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">🎮</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Juegos del Bar</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Ganá Descuentos</TextApp>
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-3 mb-5">
          {/* BOTÓN ENCUESTAS */}
          <TouchableOpacity
            onPress={() => showAlert('Encuesta de Satisfacción', 'La encuesta se habilitará una vez consumida tu comanda.')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">📝</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Encuesta</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Opiná y Calificá</TextApp>
          </TouchableOpacity>

          {/* BOTÓN HISTORIAL DE PEDIDOS */}
          <TouchableOpacity
            onPress={() => router.push('/(cliente)/cliente_home/historial')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">🧾</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Mis Pedidos</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Historial y estado</TextApp>
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-3 mb-5">
          {/* BOTÓN CHAT DE CONSULTAS */}
          <TouchableOpacity
            onPress={() => showAlert('Consultas de Mesa', 'Próximamente podrás chatear en vivo con el mozo asignado a tu mesa.')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">💬</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Consultas</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Chat en tiempo real</TextApp>
          </TouchableOpacity>

          {/* ESPACIO VACÍO PARA COMPLETAR LA GRILLA */}
          <View className="flex-1" />
        </View>
      </ScrollView>

      {/* MODAL SCANNER QR */}
      <QrScannerModal
        visible={showQrModal}
        onClose={() => setShowQrModal(false)}
        onScan={handleScanQr}
      />

      <ModalComponent />
    </SafeAreaView>
  );
}