import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../../components/ProtectedRoute';
import { CartProvider } from '../../../context/CartContext';

export default function ClienteLayout() {
  return (
    <ProtectedRoute allowedRoles={['cliente']}>
      <CartProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="menu" />
          <Stack.Screen name="pedidos" />
        </Stack>
      </CartProvider>
    </ProtectedRoute>
  );
}