import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';

export default function AdminLayout() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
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
        }}
      >
        <Tabs.Screen
          name="aprobaciones/index"
          options={{
            title: 'Aprobaciones',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="home-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="empleados"
          options={{
            title: 'Empleados',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="people-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="mesas/index"
          options={{
            title: 'Mesas',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="stats-chart-outline"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="estadisticas/index"
          options={{
            title: 'Estadísticas',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="stats-chart-outline"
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
                name="stats-chart-outline"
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