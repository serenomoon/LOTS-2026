import { Tabs } from 'expo-router';
import { ProtectedRoute, AnimatedTabIcon, CustomTabBar } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants';

export default function MozoLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['mozo']}>
      <Tabs screenOptions={tabOptions} tabBar={(props) => <CustomTabBar {...props} />}>
        <Tabs.Screen
          name="pedidos/index"
          options={{
            title: 'Pedidos',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="bell-concierge" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="cobros_cuentas"
          options={{
            title: 'Pagos',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="file-invoice-dollar" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="consultas_chat/index"
          options={{
            title: 'Chat',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="comments" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Perfil',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="user" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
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