import { Stack } from 'expo-router';

export default function AltaClienteLayout() {
    return (
        <Stack>

            <Stack.Screen
                name="index"
                options={{
                    headerShown: false,
                }}
            />


            <Stack.Screen
                name="alta_cliente_express"
                options={{
                    headerShown: false,
                }}
            />

            <Stack.Screen
                name="alta_cliente_completo"
                options={{
                    headerShown: false,
                }}
            />
        </Stack>
    );
}