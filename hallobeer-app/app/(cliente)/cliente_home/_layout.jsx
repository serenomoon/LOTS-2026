import { Stack } from 'expo-router';

export default function ClienteLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="menu"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="pedidos"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="historial"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}