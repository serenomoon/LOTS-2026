import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { TextApp } from '../../components/text';
import { CustomButton } from '../../components/CustomButton';

export default function AdminHomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#38055b] justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Panel de Administración
      </TextApp>

      <CustomButton
        textContent="Empleados"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados')}
      />

      <CustomButton
        textContent="Estadísticas"
        icon="📊"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/estadisticas')}
      />

      <CustomButton
        textContent="Ajustes"
        icon="⚙️"
        variant="primary"
        size="lg"
        containerClassName="w-full"
        onPress={() => router.push('/(admin)/ajustes')}
      />
    </View>
  );
}