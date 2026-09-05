import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomButton, TextApp } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';

export default function EmpleadosScreen() {
  const router = useRouter();
  
  return (
    <SafeAreaView className="flex-1 bg-primary-600 justify-center items-center p-5" edges={['top', 'left', 'right']}>
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Gestion de Empleados
      </TextApp>

      <CustomButton
        textContent="Lista empleados"
        icon={<FontAwesome6 name="users" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados/lista_empleados')}
      />

      <CustomButton
        textContent="Alta empleados"
        icon={<FontAwesome6 name="user-plus" size={18} color="#2b9e82" />}
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados/alta')}
      />

    </SafeAreaView>
  );
}