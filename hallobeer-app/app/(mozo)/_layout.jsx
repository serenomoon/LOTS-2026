import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';

export default function MozoLayout() {
  return (
    <ProtectedRoute allowedRoles={['mozo']}>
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
          name="pedidos/index"
          options={{
            title: 'Pedidos',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="bell-concierge"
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
              <FontAwesome6
                name="file-invoice-dollar"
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
              <FontAwesome6
                name="comments"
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