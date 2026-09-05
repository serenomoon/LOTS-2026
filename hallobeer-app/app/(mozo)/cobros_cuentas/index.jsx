import { View, Text } from 'react-native';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';

export default function CocinaHomeScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Cobros y Cuentas
      </TextApp>

      <CustomButton
        textContent="Cobros"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(mozo)/cobros_cuentas/cobros')}
      />

      <CustomButton
        textContent="Cuentas"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(mozo)/cobros_cuentas/cuentas')}
      />

    </View>
  );
}