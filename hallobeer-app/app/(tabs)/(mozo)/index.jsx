import { View, Text } from 'react-native';
import { TextApp } from '../../../components/text';
import { useAuth } from '../../../hooks/useAuth';

export default function MozoHomeScreen() {
  const { user } = useAuth();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        Bienvenido {user?.nombre || 'Mozo'}
      </TextApp>
      <TextApp className="text-white mt-4">
        Mesas y Pedidos
      </TextApp>
    </View>
  );
}