import { View, Text } from 'react-native';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';


export function BannerBienvenidaCliente({ mesaActual, onPressScanQr }) {
  return (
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

      <CustomButton
        icon="📷"
        textContent={mesaActual ? 'Escanear otro QR' : 'Escanear QR de Mesa / Bar'}
        variant="primary"
        size="lg"
        containerClassName="w-full shadow-xl"
        onPress={onPressScanQr}
      />
    </View>
  );
}
