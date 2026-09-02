<<<<<<< HEAD
import React from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
=======
// app/(tabs)/index.jsx
import { View, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
>>>>>>> 0498fa87c1ae008c7c9a2bc5a52b6092dd78555f
import { CustomButton } from '../../components/CustomButton';
import { TextApp } from '../../components/text';
import { useAuth } from '../../hooks/useAuth';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout, getUserRoleLabel } = useAuth();

  // Definir menús según el rol
  const getMenus = () => {
    console.log('Rol del usuario:', user?.rol); // Debug

    switch (user?.rol) {
      case 'admin':
        return [
          { label: 'Alta de Empleado', icon: '👤', route: '/(admin)/empleados/alta' },
          { label: 'Lista de Empleados', icon: '👥', route: '/(admin)/empleados' },
          { label: 'Alta de Plato', icon: '🍽️', route: '/(cocina)/platos/alta' },
          { label: 'Lista de Platos', icon: '📋', route: '/(cocina)/platos' },
          { label: 'Alta de Bebida', icon: '🍺', route: '/(bartender)/bebidas/alta' },
          { label: 'Lista de Bebidas', icon: '📋', route: '/(bartender)/bebidas' },
          { label: 'Reportes', icon: '📊', route: '/(admin)/reportes' },
          { label: 'Configuración', icon: '⚙️', route: '/(admin)/configuracion' },
        ];

      case 'supervisor':
        return [
          { label: 'Alta de Empleado', icon: '👤', route: '/(dueño)/empleados/alta' },
          { label: 'Lista de Empleados', icon: '👥', route: '/(dueño)/empleados' },
          { label: 'Reportes', icon: '📊', route: '/(dueño)/reportes' },
        ];

      case 'cocinero':
        return [
          { label: 'Alta de Plato', icon: '🍽️', route: '/(cocina)/platos/alta' },
          { label: 'Lista de Platos', icon: '📋', route: '/(cocina)/platos' },
          { label: 'Ver Pedidos', icon: '📝', route: '/(cocina)/pedidos' },
        ];

      case 'bartender':
        return [
          { label: 'Alta de Bebida', icon: '🍺', route: '/(bartender)/bebidas/alta' },
          { label: 'Lista de Bebidas', icon: '📋', route: '/(bartender)/bebidas' },
          { label: 'Ver Pedidos', icon: '📝', route: '/(bartender)/pedidos' },
        ];

      case 'mozo':
        return [
          { label: 'Ver Mesas', icon: '🪑', route: '/(mozo)/mesas' },
          { label: 'Tomar Pedido', icon: '📝', route: '/(mozo)/pedidos' },
        ];

      case 'metre':
        return [
          { label: 'Gestionar Mesas', icon: '🪑', route: '/(metre)/mesas' },
          { label: 'Ver Pedidos', icon: '📝', route: '/(metre)/pedidos' },
        ];

      case 'cliente':
        return [
          { label: 'Ver Menú', icon: '📋', route: '/(cliente)/menu' },
          { label: 'Mis Pedidos', icon: '🛒', route: '/(cliente)/pedidos' },
        ];

      default:
        // Si no reconoce el rol, mostrar menú de cliente
        console.warn('Rol no reconocido:', user?.rol);
        return [
          { label: 'Ver Menú', icon: '📋', route: '/(cliente)/menu' },
          { label: 'Mis Pedidos', icon: '🛒', route: '/(cliente)/pedidos' },
        ];
    }
  };

  const menus = getMenus();
  const roleLabel = getUserRoleLabel();

  const handleLogout = () => {
    logout();
  };

  return (
<<<<<<< HEAD
    <View className="flex-1 bg-[#38055b] justify-center items-center p-5">
      
      <TextApp className="text-[28px] font-bold text-[#2b9e82] mb-2.5">
        ¡Bienvenido {nombre}!
      </TextApp>
  
      <TextApp className="text-base text-[#2b9e82] mb-10">
        Hallobeer 2026
      </TextApp>
=======
    <ScrollView className="flex-1 bg-[#38055b]">
      <View className="flex-1 justify-center items-center p-5 min-h-[90%]">
        <TextApp className="text-[28px] font-bold text-[#2b9e82] mb-2.5 text-center">
          ¡Bienvenido {user?.nombre || "Usuario"}!
        </TextApp>
>>>>>>> 0498fa87c1ae008c7c9a2bc5a52b6092dd78555f

        <TextApp className="text-base text-[#2b9e82] mb-2">
          Hallobeer 2026
        </TextApp>

<<<<<<< HEAD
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
=======
        <TextApp className="text-sm text-[#ab57a8] mb-6">
          Rol: {roleLabel || 'Sin rol'} ({user?.rol || 'Sin rol'})
        </TextApp>

        {menus.map((menu, index) => (
          <CustomButton
            key={index}
            textContent={menu.label}
            icon={menu.icon}
            variant="primary"
            size="md"
            containerClassName="px-[30px] mb-4 w-full"
            onPress={() => router.push(menu.route)}
          />
        ))}

        <CustomButton
          textContent="Cerrar Sesión"
          variant="secondary"
          size="md"
          containerClassName="px-[30px] mt-4"
          onPress={handleLogout}
        />
      </View>
    </ScrollView>
>>>>>>> 0498fa87c1ae008c7c9a2bc5a52b6092dd78555f
  );
}