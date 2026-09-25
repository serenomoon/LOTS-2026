import { useState, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute, AnimatedTabIcon, CustomTabBar } from '@/components';
import { CartProvider } from '@/context/CartContext';
import {
  useTabScreenOptions,
  DEFAULT_TAB_ICON_SIZE,
} from '@/constants';
import { useAuth } from '@/hooks';
import {
  obtenerPedidosActivosCliente,
  suscribirCambiosPedidosClienteDB,
  removerSubscripcionDB,
} from '@/services';



export default function ClienteLayout() {
  const tabOptions = useTabScreenOptions();

  const { user } = useAuth();

  const [pedidosActivos, setPedidosActivos] = useState([]);

  const cargarPedidosActivos = async () => {
    if (!user?.id) {
      setPedidosActivos([]);
      return;
    }

    try {
      const { pedidos, error } =
        await obtenerPedidosActivosCliente({
          userId: user.id,
        });

      if (error) {
        console.error(
          '❌ Error obteniendo pedidos activos:',
          error
        );

        return;
      }

      setPedidosActivos(pedidos || []);

    } catch (error) {
      console.error(
        '❌ Error cargando pedido actual:',
        error
      );
    }
  };


  useEffect(() => {
    if (!user?.id) {
      setPedidosActivos([]);
      return;
    }

    cargarPedidosActivos();

    const channel = suscribirCambiosPedidosClienteDB(user.id, (pedidoModificado) => {
      console.log(
        '📡 Cambio de estado de un pedido:',
        pedidoModificado.estado
      );

      cargarPedidosActivos();
    });

    const intervalo = setInterval(() => {
      cargarPedidosActivos();
    }, 10000);


    return () => {
      clearInterval(intervalo);
      removerSubscripcionDB(channel);
    };

  }, [user?.id]);

  const ESTADOS_CON_JUEGOS = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado'];
  const pedidoEnPreparacion = pedidosActivos.some(p => ESTADOS_CON_JUEGOS.includes(p.estado));

  return (
    <ProtectedRoute
      allowedRoles={[
        'cliente',
        'cliente_anonimo',
      ]}
    >
      <CartProvider>

        <Tabs screenOptions={tabOptions} tabBar={(props) => <CustomTabBar {...props} />}>

          <Tabs.Screen
            name="cliente_home"
            options={{
              title: 'Home',
              tabBarIcon: ({ color, focused }) => (
                <AnimatedTabIcon name="house" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
              ),
            }}
          />

          <Tabs.Screen
            name="juegos/index"
            options={{
              title: 'Juegos',
              href: (pedidoEnPreparacion || user?.rol === 'cliente_anonimo') ? undefined : null,
              tabBarIcon: ({ color, focused }) => (
                <AnimatedTabIcon name="gamepad" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
              ),
            }}
          />

          <Tabs.Screen
            name="encuestas"
            options={{
              title: 'Encuestas',
              tabBarIcon: ({ color, focused }) => (
                <AnimatedTabIcon name="square-poll-vertical" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
              ),
            }}
          />

          <Tabs.Screen
            name="cliente_chat/index"
            options={{
              title: 'Chat',
              tabBarIcon: ({ color, focused }) => (
                <AnimatedTabIcon name="comments" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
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

        </Tabs>

      </CartProvider>
    </ProtectedRoute>
  );
}