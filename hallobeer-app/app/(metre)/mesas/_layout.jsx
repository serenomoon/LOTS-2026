import { Stack } from 'expo-router';

export default function MesasLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="crear"
        options={{
          headerShown: false,
        }}
      />

    </Stack>
  );
}