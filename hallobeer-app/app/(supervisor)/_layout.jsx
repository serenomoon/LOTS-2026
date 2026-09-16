import { Stack } from 'expo-router';
import { ProtectedRoute } from '@/components';

export default function SupervisorLayout() {
  return (
    <ProtectedRoute allowedRoles={['supervisor', 'dueno', 'admin']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="empleados" />
      </Stack>
    </ProtectedRoute>
  );
}