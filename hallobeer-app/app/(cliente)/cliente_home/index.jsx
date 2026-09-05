import { View, Text } from 'react-native';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ClienteHomeScreen() {
  const router = useRouter();
  
  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Panel del Bar
      </TextApp>

      <CustomButton
        textContent="Menu"
        icon={<FontAwesome6 name="burger" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cliente)/cliente_home/menu')}
      />

      <CustomButton
        textContent="Historial de Pedidos"
        icon={<FontAwesome6 name="clipboard-list" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(cliente)/cliente_home/historial')}
      />

    </View>
  );
}