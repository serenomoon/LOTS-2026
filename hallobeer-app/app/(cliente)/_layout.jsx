import { useState, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ProtectedRoute } from '@/components';
import { CartProvider } from '@/context/CartContext';
import { useTabScreenOptions, DEFAULT_TAB_ICON_SIZE } from '@/constants/tabConfig';
import { useAuth } from '@/hooks';
import { supabase } from '@/lib/supabase';
import { obtenerPedidoActualCliente } from '@/services';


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

    const channel = supabase
      .channel(`pedido-tabs-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pedidos',
        },
        (payload) => {
          const pedidoModificado =
            payload.new || payload.old;

          if (!pedidoModificado) return;

          if (
            pedidoModificado.cliente_registrado_id !==
            user.id
          ) {
            return;
          }

          console.log(
            '📡 Cambio de estado del pedido:',
            pedidoModificado.estado
          );

          cargarPedidoActual();
        }
      )
      .subscribe((status) => {
        console.log(
          '📡 Realtime pedido tabs:',
          status
        );
      });

    const intervalo = setInterval(() => {
      cargarPedidoActual();
    }, 10000);


    return () => {
      clearInterval(intervalo);
      supabase.removeChannel(channel);
    };

  }, [user?.id]);


  const pedidoEnPreparacion = pedidoActual?.estado === 'en_preparacion';

  console.log(pedidoActual);
  console.log(user.id);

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
            name="encuestas/index"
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