import { Stack } from 'expo-router';
import { CartProvider } from '@/context/CartContext';

export default function ClienteHomeLayout() {
  return (
    <CartProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="menu"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="pedidos"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="historial"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="notificaciones/index"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </CartProvider>
  );
}