import '../global.css';
import { Stack } from 'expo-router';
import { AuthProvider } from '../hooks/useAuth';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LogBox } from 'react-native';

LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(admin)" />
          <Stack.Screen name="(supervisor)" />
          <Stack.Screen name="(cocina)" />
          <Stack.Screen name="(mozo)" />
          <Stack.Screen name="(bartender)" />
          <Stack.Screen name="(cliente)" />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}