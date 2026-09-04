import { View, Text } from 'react-native';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';

export default function GestionPlatosScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Panel de Cocina
      </TextApp>

      <CustomButton
        textContent="Alta de plato"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cocina)/platos/alta')}
      />

      <CustomButton
        textContent="Lista de platos"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cocina)/platos')}
      />

      <CustomButton
        textContent="pedidos"
        icon="📊"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cocina)/pedidos')}
      />

    </View>
  );
}