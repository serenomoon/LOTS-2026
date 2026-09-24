import { View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import {
  TextApp,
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
    pedidoActual,
    actualizandoPedido,
    showQrModal,
    setShowQrModal,
    mostrarCardPedido,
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
  } = useClienteHome();

  const handleNavegarAMenu = () => {
    // 1. Si hay un pedido activo que NO ha sido finalizado ni localmente ni en BD, bloqueamos.
    const estadoBd = pedidoActual?.estado;
    const isPedidoFinalizado =
      respuestaClienteRegistrada ||
      ['recibido', 'pago_solicitado', 'pagado', 'cancelado', 'rechazado'].includes(estadoBd);

    if (pedidoActual && !isPedidoFinalizado) {
      showAlert(
        'Pedido en curso',
        'Ya tenés un pedido en curso. Por favor esperá a recibirlo o cancelarlo antes de realizar otro pedido.'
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
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <BannerBienvenidaCliente
          mesaActual={mesaActual}
          onPressScanQr={() => setShowQrModal(true)}
        />

        {mostrarCardPedido && (
          <PedidoActivoCard
            pedidoActual={pedidoActual}
            mesaActual={mesaActual}
            respuestaClienteRegistrada={respuestaClienteRegistrada}
            onPress={() => setShowDetalleModal(true)}
          />
        )}


        <View className="flex-1 gap-3">
          <TouchableOpacity
            onPress={handleNavegarAMenu}
            onLongPress={handleBypassMenuDev}
            delayLongPress={5000}
            activeOpacity={0.8}
            className="bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center justify-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <FontAwesome6 name="book-open" size={20} color="#8FD943" />
            </View>

            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">
              Menú Digital
            </TextApp>

            <TextApp className="text-[10px] text-primary-300 text-center">
              Comidas y Bebidas
            </TextApp>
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
        onClose={() => setShowDetalleModal(false)}
        pedidoActual={pedidoActual}
        mesaActual={mesaActual}
        onRespuestaPedido={manejarRespuestaPedido}
        onModificarPedido={handleModificarPedido}
        onPedirCuenta={handlePedirCuenta}
        actualizandoPedido={actualizandoPedido}
      />



      {/* MODAL DESGLOSE DE CUENTA Y BOTON PAGAR */}
      <ModalDetalleCuenta
        visible={showCuentaModal}
        onClose={() => setShowCuentaModal(false)}
        pedido={pedidoActual}
        propinaPorcentaje={propinaSeleccionada}
        onConfirmarPago={handleConfirmarPago}
        loading={enviandoPago}
      />

      <ModalComponent />
    </SafeAreaView>
  );
}