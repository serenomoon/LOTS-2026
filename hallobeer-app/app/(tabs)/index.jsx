import { View, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { CustomButton } from '../../components/CustomButton';
import { TextApp } from '../../components/text';
import { useAuth } from '../../hooks/useAuth';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout, getUserRoleLabel } = useAuth();

  // Definir menús según el rol
  const getMenus = () => {
    switch (user?.rol) {
      case 'admin':
        return [
          { label: 'Alta de Empleado', icon: '👤', route: '/(admin)/empleados/alta' },
          { label: 'Lista de Empleados', icon: '👥', route: '/(admin)/empleados' },
          { label: 'Alta de Plato', icon: '🍽️', route: '/(cocina)/platos/alta' },
          { label: 'Lista de Platos', icon: '📋', route: '/(cocina)/platos' },
          { label: 'Alta de Bebida', icon: '🍺', route: '/(bartender)/bebidas/alta' },
          { label: 'Lista de Bebidas', icon: '📋', route: '/(bartender)/bebidas' },
          { label: 'Reportes', icon: '📊', route: '/(admin)/reportes' },
          { label: 'Configuración', icon: '⚙️', route: '/(admin)/configuracion' },
        ];

      case 'supervisor':
        return [
          { label: 'Alta de Empleado', icon: '👤', route: '/(admin)/empleados/alta' },
          { label: 'Lista de Empleados', icon: '👥', route: '/(admin)/empleados' },
          { label: 'Reportes', icon: '📊', route: '/(admin)/reportes' },
        ];

      case 'cocinero':
        return [
          { label: 'Alta de Plato', icon: '🍽️', route: '/(cocina)/platos/alta' },
          { label: 'Lista de Platos', icon: '📋', route: '/(cocina)/platos' },
          { label: 'Ver Pedidos', icon: '📝', route: '/(cocina)/pedidos' },
        ];

      case 'bartender':
        return [
          { label: 'Alta de Bebida', icon: '🍺', route: '/(bartender)/bebidas/alta' },
          { label: 'Lista de Bebidas', icon: '📋', route: '/(bartender)/bebidas' },
          { label: 'Ver Pedidos', icon: '📝', route: '/(bartender)/pedidos' },
        ];

      case 'mozo':
        return [
          { label: 'Ver Mesas', icon: '🪑', route: '/(mozo)/mesas' },
          { label: 'Tomar Pedido', icon: '📝', route: '/(mozo)/pedidos' },
        ];

      case 'metre':
        return [
          { label: 'Gestionar Mesas', icon: '🪑', route: '/(metre)/mesas' },
          { label: 'Ver Pedidos', icon: '📝', route: '/(metre)/pedidos' },
        ];

      case 'cliente':
        return [
          { label: 'Ver Menú', icon: '📋', route: '/(cliente)/menu' },
          { label: 'Mis Pedidos', icon: '🛒', route: '/(cliente)/pedidos' },
        ];

      default:
        return [
          { label: 'Ver Menú', icon: '📋', route: '/(cliente)/menu' },
          { label: 'Mis Pedidos', icon: '🛒', route: '/(cliente)/pedidos' },
        ];
    }
  };

  const menus = getMenus();
  const roleLabel = getUserRoleLabel();

  const handleLogout = () => {
    logout();
  };

  return (
    <ScrollView className="flex-1 bg-background">
      <View className="flex-1 justify-center items-center p-5 min-h-[90%]">
        <TextApp className="text-3xl font-display text-accent-500 mb-1 text-center tracking-wide">
          ¡Bienvenido {user?.nombre || "Usuario"}!
        </TextApp>

        <TextApp className="text-sm font-body font-semibold text-bone-300 mb-6">
          Rol: {roleLabel || 'Sin rol'} ({user?.rol || 'Sin rol'})
        </TextApp>

        {menus.map((menu, index) => (
          <CustomButton
            key={index}
            textContent={menu.label}
            icon={menu.icon}
            variant="primary"
            size="md"
            containerClassName="px-[30px] mb-3 w-full"
            onPress={() => router.push(menu.route)}
          />
        ))}

        <CustomButton
          textContent="Cerrar Sesión"
          variant="outline"
          size="md"
          containerClassName="px-[30px] mt-4"
          onPress={handleLogout}
        />
      </View>
    </ScrollView>
  );
}