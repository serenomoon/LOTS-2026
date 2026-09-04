import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { TextApp } from '../../../../components/text';
import { CustomButton } from '../../../../components/CustomButton';

export default function AjustesScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-[#38055b] p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] text-center mb-6">
        Ajustes
      </TextApp>

      <View className="gap-4">
        <CustomButton
          textContent="Gestionar Mesas"
          icon="🪑"
          variant="primary"
          size="lg"
          containerClassName="w-full"
          onPress={() => router.push('/(admin)/mesas')} 
        />

        <CustomButton
          textContent="Ver Pedidos"
          icon="📝"
          variant="primary"
          size="lg"
          containerClassName="w-full"
          onPress={() => router.push('/(cocina)/pedidos')}
        />
      </View>
    </View>
  );
}