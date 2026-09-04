import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import crearTab from '@/utils/crearTab';
import { useAuth } from '@/hooks';

export default function TabsLayout() {
  const { user } = useAuth();

  // Definir qué tabs mostrar según el rol
  const getTabs = () => {
    const tabs = [

      crearTab({
        user: user,
        name: 'index',
        rol: ['admin', 'supervisor', 'mozo', 'metre', 'cliente', 'bartender', 'cocinero'],
        titulo: 'Inicio',
        icono: (color, size) => <Ionicons name="home" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(admin)',
        rol: 'admin',
        titulo: 'Admin',
        icono: (color, size) => <Ionicons name="settings" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(cocina)',
        rol: 'cocinero',
        titulo: 'Cocina',
        icono: (color, size) => <Ionicons name="restaurant" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(bartender)',
        rol: 'bartender',
        titulo: 'Barra',
        icono: (color, size) => <Ionicons name="beer" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(mozo)',
        rol: 'mozo',
        titulo: 'Mesas',
        icono: (color, size) => <Ionicons name="people" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(metre)',
        rol: ['admin', 'metre'],
        titulo: 'Mesas',
        icono: (color, size) => <Ionicons name="grid" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(cliente)',
        rol: 'cliente',
        titulo: 'Menú',
        icono: (color, size) => <Ionicons name="menu" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(supervisor)',
        rol: 'supervisor',
        titulo: 'Supervisar',
        icono: (color, size) => <Ionicons name="person" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(compartido)',
        rol: ['admin', 'supervisor', 'mozo', 'metre', 'cliente', 'bartender'],
        titulo: 'Notificaciones',
        icono: (color, size) => <Ionicons name="book" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: 'perfil',
        rol: ['admin', 'supervisor', 'mozo', 'metre', 'cliente', 'bartender', 'cocinero'],
        titulo: 'Perfil',
        icono: (color, size) => <Ionicons name="person" size={size} color={color} />
      }),

    ];




    return tabs;
  };

  if (!user) {
    return (
      <Tabs>
        <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      </Tabs>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2b9e82',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          backgroundColor: '#38055b',
          borderTopColor: '#2b9e82',
          paddingBottom: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: '#38055b',
        },
        headerTintColor: '#2b9e82',
      }}
    >
      {getTabs().map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={tab.options} />
      ))}
    </Tabs>
  );
}