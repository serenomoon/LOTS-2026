import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../../components/ProtectedRoute';

export default function CompartidoLayout() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor', 'cocinero', 'mozo', 'metre', 'cliente', 'bartender']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="pedidos" />
        <Stack.Screen name="notificaciones" />
      </Stack>
    </ProtectedRoute>
  );
}