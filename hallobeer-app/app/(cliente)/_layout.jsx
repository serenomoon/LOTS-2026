import { useState, useEffect, useCallback } from 'react';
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
  obtenerClienteEnListaEsperaDB,
  obtenerMesaOcupadaClienteDB,
  suscribirCambiosPedidosClienteDB,
  removerSubscripcionDB,
} from '@/services';

export default function ClienteLayout() {
  const tabOptions = useTabScreenOptions();
  const { user } = useAuth();

  const [pedidosActivos, setPedidosActivos] = useState([]);
  const [estaEnListaEspera, setEstaEnListaEspera] = useState(false);
  const [tieneMesaAsignada, setTieneMesaAsignada] = useState(false);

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

  const verificarEstadoCliente = useCallback(async () => {
    if (!user?.id) {
      setEstaEnListaEspera(false);
      setTieneMesaAsignada(false);
      return;
    }
    try {
      const [resLista, resMesa] = await Promise.all([
        obtenerClienteEnListaEsperaDB(user.id),
        obtenerMesaOcupadaClienteDB(user.id),
      ]);
      setEstaEnListaEspera(Boolean(resLista?.data));
      setTieneMesaAsignada(Boolean(resMesa?.data));
    } catch (e) {
      console.error('Error verificando estado cliente:', e);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setPedidosActivos([]);
      setEstaEnListaEspera(false);
      setTieneMesaAsignada(false);
      return;
    }

    cargarPedidosActivos();
    verificarEstadoCliente();

    const channel = suscribirCambiosPedidosClienteDB(user.id, () => {
      cargarPedidosActivos();
      verificarEstadoCliente();
    });

    const intervalo = setInterval(() => {
      cargarPedidosActivos();
      verificarEstadoCliente();
    }, 10000);

    return () => {
      clearInterval(intervalo);
      removerSubscripcionDB(channel);
    };
  }, [user?.id, verificarEstadoCliente]);


  const ESTADOS_CON_JUEGOS = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado'];
  const pedidoEnPreparacion = pedidosActivos.some(p => ESTADOS_CON_JUEGOS.includes(p.estado));

  const ESTADOS_QUE_HABILITAN_VOTO = ['recibido', 'pagado'];
  const tienePedidoValido = pedidosActivos.some(p =>
    ESTADOS_QUE_HABILITAN_VOTO.includes(p.estado)
  );

  const puedeVotarEncuesta =
    user?.rol !== 'cliente_anonimo' && tienePedidoValido;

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
              href: '/(cliente)/encuestas', 
              tabBarIcon: ({ color, focused }) => (
                <AnimatedTabIcon name="square-poll-vertical" color={color} focused={focused} size={DEFAULT_TAB_ICON_SIZE} />
              ),
            }}
            listeners={({ navigation }) => ({
              tabPress: (e) => {
                e.preventDefault();
                if (puedeVotarEncuesta) {
                  navigation.navigate('encuestas', { screen: 'index' });
                } else {
                  navigation.navigate('encuestas', { screen: 'resultados/index' });
                }
              },
            })}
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