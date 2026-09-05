import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, BackButton } from '@/components';
import { useAuth } from '@/hooks/useAuth';

export default function ListaEmpleadosScreen() {
  const { user } = useAuth();
  
  return (
    <SafeAreaView className="flex-1 bg-primary-600 p-5" edges={['top', 'left', 'right']}>
      <BackButton />

      <View className="flex-1 justify-center items-center">
        <TextApp className="text-2xl font-bold text-[#2b9e82]">
          Bienvenido {user?.nombre || 'Mozo'}
        </TextApp>
        <TextApp className="text-white mt-4">
          Lista de empleados
        </TextApp>
      </View>
    </SafeAreaView>
  );
}