import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';

export default function BartenderLayout() {
  return (
    <ProtectedRoute allowedRoles={['bartender', 'admin']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="bebidas" />
        <Stack.Screen name="pedidos" />
      </Stack>
    </ProtectedRoute>
  );
}