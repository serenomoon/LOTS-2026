import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants/tabConfig';

export default function MozoLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['mozo']}>
      <Tabs screenOptions={tabOptions}>
        <Tabs.Screen
          name="pedidos/index"
          options={{
            title: 'Pedidos',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="bell-concierge"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="cobros_cuentas"
          options={{
            title: 'Cobros/Cuentas',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="file-invoice-dollar"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="consultas_chat/index"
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

        <Tabs.Screen
          name="notificaciones/index"
          options={{
            href: null,
          }}
        />
        
      </Tabs>
    </ProtectedRoute>
  );
}