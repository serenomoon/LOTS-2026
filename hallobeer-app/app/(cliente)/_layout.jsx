import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { CartProvider } from '@/context/CartContext';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants/tabConfig';

export default function ClienteLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['cliente', 'cliente_anonimo']}>
      <CartProvider>
        <Tabs screenOptions={tabOptions}>
          <Tabs.Screen
            name="cliente_home"
            options={{
              title: 'Home',
              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="house"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="juegos/index"
            options={{
              title: 'Juegos',
              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="gamepad"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="encuestas/index"
            options={{
              title: 'Encuestas',
              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="square-poll-vertical"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="cliente_chat/index"
            options={{
              title: 'Chat',
              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="comments"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="perfil"
            options={{
              title: 'Perfil',
              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="user"
                  size={DEFAULT_TAB_ICON_SIZE}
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