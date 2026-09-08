import '../global.css';
import { Stack } from 'expo-router';
import { AuthProvider } from '../hooks/useAuth';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { Platform, LogBox } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import * as Notifications from 'expo-notifications';

LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {

  useEffect(() => {
  const comprobarNotificaciones = async () => {
    const permissions = await Notifications.getPermissionsAsync();
    console.log('PERMISOS NOTIFICACIONES:', permissions);

    if (Platform.OS === 'android') {
      const channels = await Notifications.getNotificationChannelsAsync();
      console.log('CANALES NOTIFICACIONES:', channels);
    }
  };

  comprobarNotificaciones();
}, []);

  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('overlay-swipe');
    }
  }, []);

  useEffect(() => {
    // Listener para notificaciones recibidas en primer plano
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notificación recibida:', notification);
    });

    // Listener para cuando el usuario toca una notificación
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notificación tocada:', response);
    });

    return () => {
      subscription.remove();
      responseSubscription.remove();
    };
  }, []);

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