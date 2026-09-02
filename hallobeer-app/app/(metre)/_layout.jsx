import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';

export default function MetreLayout() {
  return (
    <ProtectedRoute allowedRoles={['metre', 'dueño']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="mesas" />
        <Stack.Screen name="pedidos" />
      </Stack>
    </ProtectedRoute>
  );
}