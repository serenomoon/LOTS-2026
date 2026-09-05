import { Stack } from 'expo-router';

export default function GestionarPlatosLayout() {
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

      <Stack.Screen
        name="lista_platos"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}