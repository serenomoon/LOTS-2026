import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';

export default function AdminLayout() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="empleados" />
        <Stack.Screen name="estadisticas" />
        <Stack.Screen name="ajustes" />
        <Stack.Screen name="mesas" /> 
      </Stack>
    </ProtectedRoute>
  );
}