import { View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import {
  TextApp,
  ScreenWrapper,
  HeaderBar,
  QrScannerModal,
  BannerBienvenidaCliente,
  PedidoActivoCard,
  ModalDetallePedido,
  ModalDetalleCuenta,
} from '@/components';
import { useClienteHome } from '@/hooks';

export default function ClienteHomeScreen() {
  const router = useRouter();
  const {
    mesaActual,
    mesaQrValidada,
    pedidosActivos,
    pedidoSeleccionado,
    setPedidoSeleccionado,
    actualizandoPedido,
    showQrModal,
    setShowQrModal,
    respuestasPedidos,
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
  } = useClienteHome();

  const handleNavegarAMenu = () => {
    // Si hay algún pedido que esté esperando aceptación del mozo ('pendiente') o de la cocina ('confirmado'), no puede pedir de nuevo.
    const pedidoBloqueante = pedidosActivos.find(p => ['pendiente', 'confirmado'].includes(p.estado));
    
    if (pedidoBloqueante) {
      showAlert(
        'Pedido en curso',
        'Tenés un pedido esperando confirmación del personal. Por favor aguardá a que pase a preparación para realizar un nuevo pedido.'
      );
      return;
    }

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
  };

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <BannerBienvenidaCliente
          mesaActual={mesaActual}
          onPressScanQr={() => setShowQrModal(true)}
        />

        {pedidosActivos.filter(p => ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'recibido', 'pago_solicitado', 'rechazado'].includes(p.estado)).map(pedido => (
          <PedidoActivoCard
            key={pedido.id}
            pedidoActual={pedido}
            mesaActual={mesaActual}
            respuestaClienteRegistrada={respuestasPedidos[pedido.id]}
            onPress={() => {
              setPedidoSeleccionado(pedido);
              setShowDetalleModal(true);
            }}
          />
        ))}


        <View className="flex-1 gap-3">
          <TouchableOpacity
            onPress={handleNavegarAMenu}
            onLongPress={handleBypassMenuDev}
            delayLongPress={5000}
            activeOpacity={0.85}
            className="bg-primary-800/90 border border-primary-500/40 p-5 rounded-2xl shadow-xl flex-row items-center justify-between"
            style={{
              borderLeftWidth: 5,
              borderLeftColor: '#8FD943',
            }}
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View className="w-14 h-14 rounded-2xl bg-primary-900 border-2 border-primary-500/50 items-center justify-center mr-4">
                <FontAwesome6 name="utensils" size={24} color="#8FD943" />
              </View>

              <View className="flex-1">
                <TextApp className="font-extrabold text-bone-100 text-xl mb-0.5">
                  Menú Digital
                </TextApp>
                <TextApp className="text-base text-bone-200 font-semibold">
                  Explorá nuestras comidas, bebidas y promociones
                </TextApp>
              </View>
            </View>

            <View className="w-9 h-9 rounded-full bg-primary-700/60 items-center justify-center border border-primary-500/30">
              <FontAwesome6 name="chevron-right" size={14} color="#8FD943" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <QrScannerModal
        visible={showQrModal}
        onClose={() => setShowQrModal(false)}
        onScan={handleScanQr}
      />

      {/* MODAL DE DETALLES DEL PEDIDO */}
      <ModalDetallePedido
        visible={showDetalleModal}
        onClose={() => {
          setShowDetalleModal(false);
          setPedidoSeleccionado(null);
        }}
        pedidoActual={pedidoSeleccionado}
        mesaActual={mesaActual}
        onRespuestaPedido={(fueRecibido) => manejarRespuestaPedido(fueRecibido, pedidoSeleccionado?.id)}
        onModificarPedido={() => handleModificarPedido(pedidoSeleccionado?.id)}
        onPedirCuenta={() => handlePedirCuenta(pedidoSeleccionado?.id)}
        actualizandoPedido={actualizandoPedido}
      />

      {/* MODAL DESGLOSE DE CUENTA Y BOTON PAGAR */}
      <ModalDetalleCuenta
        visible={showCuentaModal}
        onClose={() => setShowCuentaModal(false)}
        pedido={pedidoSeleccionado}
        propinaPorcentaje={propinaSeleccionada}
        onChangePropina={() => {
          setShowCuentaModal(false);
          setShowQrModal(true);
        }}
        onConfirmarPago={handleConfirmarPago}
        loading={enviandoPago}
      />

      <ModalComponent />
    </ScreenWrapper>
  );
}