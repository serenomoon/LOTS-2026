import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../../components/ProtectedRoute';

export default function MozoLayout() {
  return (
    <ProtectedRoute allowedRoles={['mozo', 'metre']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="mesas" />
        <Stack.Screen name="pedidos" />
      </Stack>
    </ProtectedRoute>
  );
}