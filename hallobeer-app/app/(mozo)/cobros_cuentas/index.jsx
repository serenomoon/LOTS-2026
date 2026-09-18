import { View, Text } from 'react-native';
import { ScreenWrapper, CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';

export default function CocinaHomeScreen() {
  const router = useRouter();
  
  return (
    <ScreenWrapper className="flex-1  justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Cobros y Cuentas
      </TextApp>

      <CustomButton
        textContent="Cobros"
        icon={<FontAwesome6 name="money-bill" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(mozo)/cobros_cuentas/cobros')}
      />

      <CustomButton
        textContent="Cuentas"
        icon={<FontAwesome6 name="file-invoice-dollar" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(mozo)/cobros_cuentas/cuentas')}
      />

    </ScreenWrapper>
  );
}