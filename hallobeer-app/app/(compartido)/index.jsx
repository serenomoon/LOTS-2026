import { View } from 'react-native';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';

export default function CompartidoHomeScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
          <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
            Panel de Administración
          </TextApp>
    
          <CustomButton
            textContent="Notificaciones"
            icon="📊"
            variant="primary"
            size="lg"
            containerClassName="w-full mb-4"
            onPress={() => router.push('/(compartido)/notificaciones')}
          />
    
          <CustomButton
            textContent="Pedidos"
            icon="⚙️"
            variant="primary"
            size="lg"
            containerClassName="w-full"
            onPress={() => router.push('(compartido)/pedidos')}
          />
        </View>
  );
}