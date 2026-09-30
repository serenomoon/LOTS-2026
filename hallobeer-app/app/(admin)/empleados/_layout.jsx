import { Stack } from 'expo-router';

export default function EmpleadosLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="alta"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}