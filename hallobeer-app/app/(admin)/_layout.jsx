import { Tabs } from 'expo-router';
import { ProtectedRoute, AnimatedTabIcon, CustomTabBar } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants';

export default function AdminLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor', 'dueno']}>
      <Tabs screenOptions={tabOptions} tabBar={(props) => <CustomTabBar {...props} />}>
        <Tabs.Screen
          name="aprobaciones/index"
          options={{
            title: 'Aprobar',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="clipboard-check" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="empleados"
          options={{
            title: 'Empleados',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="users" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="mesas"
          options={{
            title: 'Mesas',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="chair" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="estadisticas/index"
          options={{
            title: 'Métricas',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="chart-pie" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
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