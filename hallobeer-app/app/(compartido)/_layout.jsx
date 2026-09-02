import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';

export default function CompartidoLayout() {
  return (
    <ProtectedRoute allowedRoles={['dueño', 'supervisor', 'cocinero', 'mozo', 'metre', 'cliente']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="pedidos/detalle" />
        <Stack.Screen name="notificaciones" />
      </Stack>
    </ProtectedRoute>
  );
}