import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';

export default function AdminLayout() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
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
        }}
      >
        <Tabs.Screen
          name="aprobaciones/index"
          options={{
            title: 'Aprobaciones',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="clipboard-check"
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
              <FontAwesome6
                name="users"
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
              <FontAwesome6
                name="chair"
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
              <FontAwesome6
                name="chart-pie"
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