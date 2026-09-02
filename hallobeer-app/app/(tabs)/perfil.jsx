// app/(tabs)/perfil.jsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { TextApp } from '../../components/text';
import { useAuth } from '../../hooks/useAuth';
import { CustomButton } from '../../components/CustomButton';

export default function PerfilScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <View className="flex-1 bg-[#38055b] justify-center items-center p-5">
      <View className="w-24 h-24 rounded-full bg-[#2b9e82] justify-center items-center mb-4">
        <Text className="text-4xl text-white font-bold">
          {user?.nombre?.charAt(0) || 'U'}
        </Text>
      </View>
      
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        {user?.nombre || 'Usuario'}
      </TextApp>
      
      <TextApp className="text-white mt-2">
        {user?.email || 'Sin email'}
      </TextApp>
      
      <TextApp className="text-[#ab57a8] mt-1">
        Rol: {user?.rol || 'Sin rol'}
      </TextApp>

      <CustomButton
        textContent="Cerrar Sesión"
        variant="secondary"
        size="md"
        containerClassName="mt-8 w-full"
        onPress={logout}
      />
    </View>
  );
}