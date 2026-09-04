import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../../components/ProtectedRoute';

export default function ClienteLayout() {
  return (
    <ProtectedRoute allowedRoles={['cliente']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="menu" />
        <Stack.Screen name="pedidos" />
      </Stack>
    </ProtectedRoute>
  );
}