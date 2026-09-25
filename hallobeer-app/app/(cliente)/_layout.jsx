import { useState, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute, AnimatedTabIcon } from '@/components';
import { CartProvider } from '@/context/CartContext';
import {
  useTabScreenOptions,
  DEFAULT_TAB_ICON_SIZE,
} from '@/constants';
import { useAuth } from '@/hooks';
import {
  obtenerPedidoActualCliente,
  suscribirCambiosPedidosClienteDB,
  removerSubscripcionDB,
} from '@/services';



export default function ClienteLayout() {
  const tabOptions = useTabScreenOptions();

  const { user } = useAuth();

  const [pedidoActual, setPedidoActual] = useState(null);

  const cargarPedidoActual = async () => {
    if (!user?.id) {
      setPedidoActual(null);
      return;
    }

    try {
      const { pedido, error } =
        await obtenerPedidoActualCliente({
          userId: user.id,
        });

      if (error) {
        console.error(
          '❌ Error obteniendo pedido actual:',
          error
        );

        return;
      }

      setPedidoActual(pedido || null);

    } catch (error) {
      console.error(
        '❌ Error cargando pedido actual:',
        error
      );
    }
  };


  useEffect(() => {
    if (!user?.id) {
      setPedidoActual(null);
      return;
    }

    cargarPedidoActual();

    const channel = suscribirCambiosPedidosClienteDB(user.id, (pedidoModificado) => {
      console.log(
        '📡 Cambio de estado del pedido:',
        pedidoModificado.estado
      );

      cargarPedidoActual();
    });

    const intervalo = setInterval(() => {
      cargarPedidoActual();
    }, 10000);


    return () => {
      clearInterval(intervalo);
      removerSubscripcionDB(channel);
    };

  }, [user?.id]);

  const ESTADOS_CON_JUEGOS = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado'];
  const pedidoEnPreparacion = ESTADOS_CON_JUEGOS.includes(pedidoActual?.estado);

  return (
    <ProtectedRoute
      allowedRoles={[
        'cliente',
        'cliente_anonimo',
      ]}
    >
      <CartProvider>

        <Tabs screenOptions={tabOptions}>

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