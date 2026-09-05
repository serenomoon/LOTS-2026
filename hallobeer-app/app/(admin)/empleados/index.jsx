import { View, Text } from 'react-native';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';

export default function EmpleadosScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Gestion de Empleados
      </TextApp>

      <CustomButton
        textContent="Lista empleados"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados')}
      />

      <CustomButton
        textContent="Alta empleados"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados/alta')}
      />

    </View>
  );
}