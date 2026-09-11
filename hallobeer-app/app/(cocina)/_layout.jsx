import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants/tabConfig';

export default function CocinaLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['cocinero']}>
      <Tabs screenOptions={tabOptions}>
        <Tabs.Screen
          name="comidas_pendientes/index"
          options={{
            title: 'Comidas Pendientes',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="fire"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="gestion_platos"
          options={{
            title: 'Gestion Platos',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="utensils"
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