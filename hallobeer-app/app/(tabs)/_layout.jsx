// app/(tabs)/_layout.jsx
import { Tabs } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
  const { user } = useAuth();

  // Definir qué tabs mostrar según el rol
  const getTabs = () => {
    const tabs = [
      // Tab de Inicio - SIEMPRE visible
      {
        name: 'index',
        options: {
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }
      }
    ];

    // Según el rol, agregar tabs
    if (user?.rol === 'admin' || user?.rol === 'supervisor') {
      tabs.push({
        name: '(admin)',
        options: {
          title: 'Admin',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }
      });
    }

    if (user?.rol === 'admin' || user?.rol === 'cocinero') {
      tabs.push({
        name: '(cocina)',
        options: {
          title: 'Cocina',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant" size={size} color={color} />
          ),
        }
      });
    }

    if (user?.rol === 'admin' || user?.rol === 'bartender') {
      tabs.push({
        name: '(bartender)',
        options: {
          title: 'Barra',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="beer" size={size} color={color} />
          ),
        }
      });
    }

    if (user?.rol === 'mozo') {
      tabs.push({
        name: '(mozo)',
        options: {
          title: 'Mesas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }
      });
    }

    if (user?.rol === 'metre') {
      tabs.push({
        name: '(metre)',
        options: {
          title: 'Mesas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
        }
      });
    }

    if (user?.rol === 'cliente') {
      tabs.push({
        name: '(cliente)',
        options: {
          title: 'Menú',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="menu" size={size} color={color} />
          ),
        }
      });
    }

    // Perfil - SIEMPRE visible
    tabs.push({
      name: 'perfil',
      options: {
        title: 'Perfil',
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="person" size={size} color={color} />
        ),
      }
    });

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