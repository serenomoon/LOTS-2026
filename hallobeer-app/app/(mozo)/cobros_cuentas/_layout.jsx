import { Stack } from 'expo-router';

export default function CobrosCuentasLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="cobros"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="cuentas"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}