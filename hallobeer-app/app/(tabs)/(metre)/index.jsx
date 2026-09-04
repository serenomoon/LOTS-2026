import { View, Text } from 'react-native';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';

export default function MetreHomeScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
          <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
            Panel de Administración
          </TextApp>
    
          <CustomButton
            textContent="Mesas"
            icon="📊"
            variant="primary"
            size="lg"
            containerClassName="w-full mb-4"
            onPress={() => router.push('/(metre)/mesas')}
          />
    
          <CustomButton
            textContent="Pedidos"
            icon="⚙️"
            variant="primary"
            size="lg"
            containerClassName="w-full"
            onPress={() => router.push('(metre)/pedidos')}
          />
        </View>
  );
}