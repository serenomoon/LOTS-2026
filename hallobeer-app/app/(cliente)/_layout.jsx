import { useState, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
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

        <Tabs screenOptions={tabOptions}>

          <Tabs.Screen
            name="cliente_home"
            options={{
              title: 'Home',

              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="house"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="juegos/index"
            options={{
              title: 'Juegos',
              href: pedidoEnPreparacion
                ? undefined
                : null,

              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="gamepad"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="encuestas"
            options={{
              title: 'Encuestas',

              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="square-poll-vertical"
                  size={DEFAULT_TAB_ICON_SIZE}
                  color={color}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="cliente_chat/index"
            options={{
              title: 'Chat',

              tabBarIcon: ({ color }) => (
                <FontAwesome6
                  name="comments"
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

        </Tabs>

      </CartProvider>
    </ProtectedRoute>
  );
}