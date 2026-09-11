import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants/tabConfig';

export default function MetreLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['metre']}>
      <Tabs screenOptions={tabOptions}>
        <Tabs.Screen
          name="lista_espera/index"
          options={{
            title: 'Lista de Espera',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="list-ol"
                size={DEFAULT_TAB_ICON_SIZE}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="alta_cliente"
          options={{
            title: 'Alta Clientes',
            tabBarIcon: ({ color }) => (
              <FontAwesome6
                name="user-plus"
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