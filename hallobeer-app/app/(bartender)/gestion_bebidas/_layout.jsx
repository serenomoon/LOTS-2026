import { Stack } from 'expo-router';

export default function GestionarBebidasLayout() {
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
        name="lista_bebidas"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}