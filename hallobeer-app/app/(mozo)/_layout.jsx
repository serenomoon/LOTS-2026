import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';

export default function MozoLayout() {
  return (
    <ProtectedRoute allowedRoles={['mozo']}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#2b9e82',
          tabBarInactiveTintColor: '#9ca3af',

          tabBarStyle: {
            backgroundColor: '#38055b',
            borderTopColor: '#2b9e82',
            paddingBottom: 5,
            height: 60,
          },

          headerStyle: {
            backgroundColor: '#38055b',
          },

          headerTintColor: '#2b9e82',
        }}
      >

        <Tabs.Screen
          name="pedidos/index"
          options={{
            title: 'Pedidos',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="restaurant-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="cobros_cuentas"
          options={{
            title: 'Cobros/Cuentas',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="restaurant-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="consultas_chat/index"
          options={{
            title: 'Chat',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="restaurant-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Perfil',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="person-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </ProtectedRoute>
  );
}