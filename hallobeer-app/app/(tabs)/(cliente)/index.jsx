import { View, Text } from 'react-native';
import { TextApp } from '../../../components/text';

export default function MenuScreen() {
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        Menú
      </TextApp>
      <TextApp className="text-white mt-4">
        Aquí irá el menú para clientes
      </TextApp>
    </View>
  );
}