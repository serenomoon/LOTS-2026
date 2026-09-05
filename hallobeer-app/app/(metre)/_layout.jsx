import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';

export default function MetreLayout() {
  return (
    <ProtectedRoute allowedRoles={['metre']}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#8FD943',
          tabBarInactiveTintColor: '#B56FDD',

          tabBarStyle: {
            backgroundColor: '#551B73',
            borderTopColor: '#8FD943',
            paddingBottom: 5,
            height: 60,
          },

          headerStyle: {
            backgroundColor: '#551B73',
          },

          headerTintColor: '#8FD943',
        }}
      >

        <Tabs.Screen
          name="lista_espera/index"
          options={{
            title: 'Lista de Espera',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="list-ol"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="alta_cliente/index"
          options={{
            title: 'Alta Clientes',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="user-plus"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="mesas"
          options={{
            title: 'Mesas',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="chair"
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
              <FontAwesome6
                name="user"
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