import { ProtectedRoute } from '@/components';
import { Stack } from 'expo-router';


export default function MetreLayout() {
  return (
    <ProtectedRoute allowedRoles={['metre', 'admin']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="mesas" />
        <Stack.Screen name="pedidos" />
      </Stack>
    </ProtectedRoute>
  );
}