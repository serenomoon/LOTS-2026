import { Stack } from 'expo-router';

export default function EmpleadosLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#280C36' } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="alta" />
    </Stack>
  );
}