import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { CartProvider } from '@/context/CartContext';

export default function ClienteLayout() {
  return (
    <ProtectedRoute allowedRoles={['cliente', 'cliente_anonimo']}>
      <CartProvider>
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
          name="cliente_home"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="house"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="juegos/index"
          options={{
            title: 'Juegos',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="gamepad"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="encuestas/index"
          options={{
            title: 'Encuestas',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="square-poll-vertical"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="cliente_chat/index"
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
      </CartProvider>
    </ProtectedRoute>
  );
}