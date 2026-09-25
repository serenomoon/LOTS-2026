import { Tabs } from 'expo-router';
import { ProtectedRoute, AnimatedTabIcon, CustomTabBar } from '@/components';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants';

export default function MetreLayout() {
  const tabOptions = useTabScreenOptions();
  return (
    <ProtectedRoute allowedRoles={['metre']}>
      <Tabs screenOptions={tabOptions} tabBar={(props) => <CustomTabBar {...props} />}>
        <Tabs.Screen
          name="lista_espera/index"
          options={{
            title: 'Espera',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="list-ol" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
            ),
          }}
        />

        <Tabs.Screen
          name="alta_cliente"
          options={{
            title: 'Alta',
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon name="user-plus" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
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