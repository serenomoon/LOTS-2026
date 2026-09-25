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
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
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
        onConfirmarPago={handleConfirmarPago}
        loading={enviandoPago}
      />

      <ModalComponent />
    </SafeAreaView>
  );
}