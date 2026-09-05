import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';

export default function CocinaLayout() {
  return (
    <ProtectedRoute allowedRoles={['cocinero']}>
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
          name="comidas_pendientes/index"
          options={{
            title: 'Comidas Pendientes',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="fire"
                size={size}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="gestion_platos"
          options={{
            title: 'Gestion Platos',
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6
                name="utensils"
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