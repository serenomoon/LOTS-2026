import { View, Text } from 'react-native';
import { TextApp } from '../../../components/text';

export default function AltaBebidaScreen() {
  return (
    <View className="flex-1 bg-[#38055b] justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        Alta de Bebida
      </TextApp>
      <TextApp className="text-white mt-4">
        Aquí irá el formulario para dar de alta bebidas
      </TextApp>
    </View>
  );
}