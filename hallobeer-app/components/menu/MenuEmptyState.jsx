import { View } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '@/components';

export function MenuEmptyState() {
  return (
    <View className="flex-1 justify-center items-center px-6">
      <FontAwesome6 name="utensils" size={60} color="#ab57a8" />
      <TextApp className="text-white text-lg font-bold text-center mt-4">
        No hay productos disponibles
      </TextApp>
      <TextApp className="text-bone-300 text-sm text-center mt-2">
        Probá con otro filtro
      </TextApp>
    </View>
  );
}