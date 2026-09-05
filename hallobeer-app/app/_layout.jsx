import '../global.css';
import { Stack } from 'expo-router';
import { AuthProvider } from '../hooks/useAuth';
import { useEffect } from 'react';
import { Platform, LogBox } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('overlay-swipe');
    }
  }, []);

  return (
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
  );
}