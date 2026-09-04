import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import crearTab from '@/utils/crearTab';
import { useAuth } from '@/hooks';

export default function TabsLayout() {
  const { user } = useAuth();

  const getTabs = () => {
    const tabs = [

      // crearTab({
      //   user: user,
      //   name: 'index',
      //   rol: ['admin', 'supervisor', 'mozo', 'metre', 'cliente', 'bartender', 'cocinero'],
      //   titulo: 'Inicio',
      //   icono: (color, size) => <Ionicons name="home" size={size} color={color} />
      // }),

      crearTab({
        user: user,
        name: '(bartender)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),
      crearTab({
        user: user,
        name: '(cliente)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),
      crearTab({
        user: user,
        name: '(cocina)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),
      crearTab({
        user: user,
        name: '(metre)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),
      crearTab({
        user: user,
        name: '(mozo)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),
      crearTab({
        user: user,
        name: '(supervisor)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(admin)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(compartido)',
        rol: 'otro',
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),
      ////////////////////////////////
      crearTab({
        user: user,
        name: '(aprobaciones)',
        rol: ['admin','supervisor'],
        titulo: 'Aprobaciones',
        icono: (color, size) => <Ionicons name="person-add-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(empleados)',
        rol: ['admin','supervisor'],
        titulo: 'Empleados',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(mesas)',
        rol: ['admin','supervisor','metre'],
        titulo: 'Mesas',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(estadisticas)',
        rol: ['admin','supervisor','metre'],
        titulo: 'Estadisticas',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(lista_espera)',
        rol: 'metre',
        titulo: 'Lista Espera',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(alta_cliente)',
        rol: 'metre',
        titulo: 'Alta Clientes',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(pedidos)',
        rol: 'mozo',
        titulo: 'Pedidos',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(chat)',
        rol: 'mozo',
        titulo: 'Chat Consultas',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(cobros_cuenta)',
        rol: 'mozo',
        titulo: 'Cobros/Cuenta',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(pendientes_comidas)',
        rol: 'cocinero',
        titulo: 'Comidas Pendientes',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(gestion_platos)',
        rol: 'cocinero',
        titulo: 'Gestionar Platos',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(pendientes_bebidas)',
        rol: 'bartender',
        titulo: 'Bebidas Pendientes',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(gestion_bebidas)',
        rol: 'bartender',
        titulo: 'Gestionar Bebidas',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(cliente_home)',
        rol: 'cliente',
        titulo: 'Home',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(juegos)',
        rol: 'cliente',
        titulo: 'Juegos',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(consulta_mozo)',
        rol: 'cliente',
        titulo: 'Consultar Mozo',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: '(encuestas)',
        rol: 'cliente',
        titulo: 'Encuestas',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
      }),

      crearTab({
        user: user,
        name: 'perfil',
        rol: ['admin','supervisor','metre','mozo','bartender','cocinero','cliente'],
        titulo: 'Perfil',
        icono: (color, size) => <Ionicons name="person-outline" size={size} color={color} />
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