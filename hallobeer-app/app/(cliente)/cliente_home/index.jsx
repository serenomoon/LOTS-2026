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
  ScreenWrapper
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
    <ScreenWrapper className="flex-1  px-4" edges={['left', 'right']}>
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