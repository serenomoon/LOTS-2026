import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';

export default function CocinaLayout() {
  return (
    <ProtectedRoute allowedRoles={['cocinero', 'admin']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="platos" />
        <Stack.Screen name="pedidos" />
      </Stack>
    </ProtectedRoute>
  );
}