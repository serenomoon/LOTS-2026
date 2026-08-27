import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  const handleLogout = () => {
    alert('Cerrar sesión');
    router.replace('/login');
  };

  return (
    <View className="flex-1 bg-[#F5EDE3] justify-center items-center p-5">
      <Text className="text-[28px] font-bold text-[#5D4037] mb-2.5">
        ¡Bienvenido!
      </Text>
      <Text className="text-base text-[#795548] mb-10">
        Hallobeer 2026
      </Text>

      <TouchableOpacity 
        className="bg-[#D32F2F] px-[30px] py-3 rounded-lg"
        onPress={handleLogout}
      >
        <Text className="text-white text-base font-bold">
          Cerrar Sesión
        </Text>
      </TouchableOpacity>
    </View>
  );
}