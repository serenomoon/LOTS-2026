import { View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import {
  ScreenWrapper,
  TextApp,
  HeaderBar,
  QrScannerModal,
  BannerBienvenidaCliente,
  PedidoActivoCard,
  ModalDetallePedido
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
    handleModificarPedido
  } = useClienteHome();

  const handleNavegarAMenu = () => {
    // 1. Si hay un pedido activo que NO ha sido finalizado ni localmente ni en BD, bloqueamos.
    const estadoBd = pedidoActual?.estado;
    const isPedidoFinalizado = 
      respuestaClienteRegistrada || 
      ['recibido', 'cancelado', 'rechazado'].includes(estadoBd);
      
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
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <BannerBienvenidaCliente
          mesaActual={mesaActual}
          onPressScanQr={() => setShowQrModal(true)}
        />

        {mostrarCardPedido && (
          <PedidoActivoCard
            pedidoActual={pedidoActual}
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
            className="bg-primary-900/90 border-2 border-primary-500/30 p-6 rounded-3xl shadow-xl items-center justify-center mb-4"
          >
            <View className="w-16 h-16 rounded-2xl bg-accent-400/20 border border-accent-400/40 justify-center items-center mb-3">
              <FontAwesome6 name="book-open" size={28} color="#8FD943" />
            </View>

            <TextApp className="text-2xl font-black text-bone-100 mb-1 text-center">
              Menú Digital
            </TextApp>

            <TextApp className="text-sm text-primary-200 font-medium text-center">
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

      {/* NUEVO MODAL DE DETALLES */}
      <ModalDetallePedido
        visible={showDetalleModal}
        onClose={() => setShowDetalleModal(false)}
        pedidoActual={pedidoActual}
        mesaActual={mesaActual}
        onRespuestaPedido={manejarRespuestaPedido}
        onModificarPedido={handleModificarPedido}
        actualizandoPedido={actualizandoPedido}
      />

      <ModalComponent />
    </ScreenWrapper>
  );
}