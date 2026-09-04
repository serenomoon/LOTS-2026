import { Stack } from 'expo-router';
import { ProtectedRoute } from '../../../components/ProtectedRoute';

export default function SupervisorLayout() {
  return (
    <ProtectedRoute allowedRoles={['supervisor', 'dueño']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="empleados" />
      </Stack>
    </ProtectedRoute>
  );
}