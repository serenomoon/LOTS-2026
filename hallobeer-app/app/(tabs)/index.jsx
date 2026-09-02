import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ButtonApp } from '../../components/button';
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

      <ButtonApp
        textContent="➕ Alta de Empleado"
        containerClassName="bg-[#2b9e82] px-[30px] py-3 rounded-lg mb-4"
        textClassName="text-white text-base font-bold"
        onPress={() => router.push('/empleados/alta')}
      />

       <ButtonApp
        textContent="➕ Alta de Plato"
        containerClassName="bg-[#2b9e82] px-[30px] py-3 rounded-lg mb-4"
        textClassName="text-white text-base font-bold"
        onPress={() => router.push('/platos/alta')}
      />

      <ButtonApp
        textContent="Cerrar Sesión"
        containerClassName="bg-[#ab57a8] px-[30px] py-3 rounded-lg"
        textClassName="text-white text-base font-bold"
        onPress={handleLogout}
      />
    </View>
  );
}