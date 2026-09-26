import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute, CustomTabBar } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants';

export default function BartenderLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['bartender']}>
      <Tabs screenOptions={tabOptions} tabBar={(props) => <CustomTabBar {...props} />}>
        <Tabs.Screen
          name="bebidas_pendientes/index"
          options={{
            title: 'Bebidas Pendientes',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="martini-glass"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="gestion_bebidas"
          options={{
            title: 'Gestion Bebidas',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="wine-bottle"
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