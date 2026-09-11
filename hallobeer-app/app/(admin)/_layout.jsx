import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants/tabConfig';

export default function AdminLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <Tabs screenOptions={tabOptions}>
        <Tabs.Screen
          name="aprobaciones/index"
          options={{
            title: 'Aprobaciones',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="clipboard-check"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="empleados"
          options={{
            title: 'Empleados',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="users"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="mesas"
          options={{
            title: 'Mesas',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="chair"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="estadisticas/index"
          options={{
            title: 'Estadísticas',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="chart-pie"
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