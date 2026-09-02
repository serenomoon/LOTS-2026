import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';

export default function AdminLayout() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="empleados" />
        <Stack.Screen name="reportes" />
        <Stack.Screen name="configuracion" />
      </Stack>
    </ProtectedRoute>
  );
}