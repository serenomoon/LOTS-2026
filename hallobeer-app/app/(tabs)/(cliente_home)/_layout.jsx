import { ProtectedRoute } from '@/components';
import { Stack } from 'expo-router';


export default function AdminLayout() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="empleados" options={{ title: 'Empleados' }} />
        <Stack.Screen name="index" />
        <Stack.Screen name="estadisticas" />
        <Stack.Screen name="ajustes" />
        <Stack.Screen name="mesas" /> 
      </Stack>
    </ProtectedRoute>
  );
}