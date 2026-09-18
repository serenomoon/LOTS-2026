import { View, Text } from 'react-native';
import { ScreenWrapper, CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';

export default function CocinaHomeScreen() {
  const router = useRouter();
  
  return (
    <ScreenWrapper className="flex-1  justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Gestion de Platos
      </TextApp>

      <CustomButton
        textContent="Alta plato"
        icon={<FontAwesome6 name="plus" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cocina)/gestion_platos/alta')}
      />

      <CustomButton
        textContent="Lista platos"
        icon={<FontAwesome6 name="utensils" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cocina)/gestion_platos/lista_platos')}
      />

    </ScreenWrapper>
  );
}