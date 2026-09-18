import { View } from 'react-native';
import { ScreenWrapper, CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';

export default function CompartidoHomeScreen() {
  const router = useRouter();
  
  return (
    <ScreenWrapper className="flex-1  justify-center items-center p-5">
          <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
            Panel de Administración
          </TextApp>
    
          <CustomButton
            textContent="Notificaciones"
            icon={<FontAwesome6 name="bell" size={18} color="#2b9e82" />}
            variant="primary"
            size="lg"
            containerClassName="w-full mb-4"
            onPress={() => router.push('/(compartido)/notificaciones')}
          />
    
          <CustomButton
            textContent="Pedidos"
            icon={<FontAwesome6 name="clipboard-list" size={18} color="#2b9e82" />}
            variant="primary"
            size="lg"
            containerClassName="w-full"
            onPress={() => router.push('(compartido)/pedidos')}
          />
        </ScreenWrapper>
  );
}