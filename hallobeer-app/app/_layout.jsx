// Lista de errores que a ignorar
const IGNORED_ERRORS = [
  'Unable to activate keep awake',
  'The current activity is no longer available',
];
if (__DEV__) {
  const originalError = console.error;
  console.error = (...args) => {
    const fullMessage = args.join(' ');
    if (IGNORED_ERRORS.some(pattern => fullMessage.includes(pattern))) {
      return;
    }
    originalError(...args);
  };
}

import '../global.css';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/hooks';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { Platform, LogBox } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import * as Notifications from 'expo-notifications';
import { createAudioPlayer } from 'expo-audio';
import * as WebBrowser from 'expo-web-browser';

// Fundamental para que Expo AuthSession cierre los popups de Login en la web y maneje el retorno nativo
WebBrowser.maybeCompleteAuthSession();

import {
  useFonts,
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
} from '@expo-google-fonts/nunito';
import { Creepster_400Regular } from '@expo-google-fonts/creepster';
import {
  Fredoka_300Light,
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka';
import { NotificationProvider } from '@/context/NotificationContext';

import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';


export const splashSound = createAudioPlayer(require('../assets/sounds/groovy.mp3'));

try {
  configureReanimatedLogger({
    level: ReanimatedLogLevel.warn,
    strict: false,
  });
} catch (e) {
  // Ignorar si el logger de Reanimated no está presente
}

LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
  '[Reanimated] Writing to',
  "Writing to 'value' during component render",
  'Unable to activate keep awake',
  'The current activity is no longer available',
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
  const [fontsLoaded] = useFonts({
    Creepster_400Regular,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    Fredoka_300Light,
    Fredoka_400Regular,
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });

  useEffect(() => {
    const comprobarNotificaciones = async () => {
      try {
        await Notifications.getPermissionsAsync();

        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('default', {
            name: 'Notificaciones HalloBeer',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FFA500',
            enableVibrate: true,
            showBadge: true,
          });
        }
      } catch (e) {
        console.warn('Error configurando canal de notificaciones:', e?.message || e);
      }
    };

    comprobarNotificaciones();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('sticky-immersive');
    }
  }, []);

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      // console.log('Notificación recibida:', notification);
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notificación tocada:', response);
    });

    return () => {
      subscription.remove();
      responseSubscription.remove();
    };
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NotificationProvider>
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
        </NotificationProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}