import { ProtectedRoute } from '@/components';
import { Stack } from 'expo-router';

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