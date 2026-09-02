import React from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CustomButton } from '../../components/CustomButton';
import { TextApp } from '../../components/text';

export default function HomeScreen() {
  const router = useRouter();
  const { nombre = "Usuario" } = useLocalSearchParams()

  const handleLogout = () => {
    alert('Cerrar sesión');
    router.replace('/login');
  };
  return (
    <View className="flex-1 bg-[#38055b] justify-center items-center p-5">
      
      <TextApp className="text-[28px] font-bold text-[#2b9e82] mb-2.5">
        ¡Bienvenido {nombre}!
      </TextApp>
  
      <TextApp className="text-base text-[#2b9e82] mb-10">
        Hallobeer 2026
      </TextApp>

      <CustomButton
        textContent="Alta de Empleado"
        icon="➕"
        variant="primary"
        size="md"
        containerClassName="px-[30px] mb-4"
        onPress={() => router.push('/empleados/alta')}
      />

      <CustomButton
        textContent="➕ Alta de Plato"
        containerClassName="bg-[#2b9e82] px-[30px] py-3 rounded-lg mb-4"
        textClassName="text-white text-base font-bold"
        onPress={() => router.push('/platos/alta')}
      />

      <CustomButton
        textContent="➕ Alta de Trago"
        containerClassName="bg-[#2b9e82] px-[30px] py-3 rounded-lg mb-4"
        textClassName="text-white text-base font-bold"
        onPress={() => router.push('/bebidas/alta')}
      />

      <CustomButton
        textContent="Cerrar Sesión"
        variant="secondary"
        size="md"
        containerClassName="px-[30px]"
        onPress={handleLogout}
      />
    </View>
  );
}