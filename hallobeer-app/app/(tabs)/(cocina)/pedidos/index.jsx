import { View, Text } from 'react-native';
import { TextApp } from '../../../../components/text';

export default function PedidosCocinaScreen() {
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        Pedidos en Cocina
      </TextApp>
      <TextApp className="text-white mt-4">
        Aquí irán los pedidos para la cocina
      </TextApp>
    </View>
  );
}