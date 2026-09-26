import { View, Text, Image, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useAuth } from '@/hooks/auth/useAuth';
import { useNotificaciones } from '@/context/NotificationContext';
import { TextApp } from '../ui/text';

const tailwindConfig = require('../../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

import {
  ROLE_EMOJIS,
  DEFAULT_ROLE_SUBTITLES,
  ROLE_NOTIFICATION_ROUTES,
  ROLE_INITIAL_ROUTES,
} from '@/constants';

export function HeaderBar({ subtitle, onNotificationPress }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  const { user, getUserRoleLabel } = useAuth();
  const { noLeidas } = useNotificaciones(); // ✅ Badge de no leídas

  const userRole = user?.rol || 'cliente';
  const roleLabel = getUserRoleLabel() || 'Usuario';
  const roleIcon = ROLE_EMOJIS[userRole] || 'user';
  const displaySubtitle = subtitle || DEFAULT_ROLE_SUBTITLES[userRole] || 'RESTOBAR';

  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 0;
  const dynamicPaddingTop = Math.max(insets.top, statusBarHeight) + 6;

  // ✅ Manejar click en notificaciones (Toggle: si ya está abierta, la cierra)
  const handleNotificationPress = () => {
    // Si viene una función personalizada, la usa
    if (onNotificationPress) {
      onNotificationPress();
      return;
    }

    // Si ya estamos en notificaciones, la cerramos (volver atrás)
    if (pathname?.includes('notificaciones')) {
      if (router.canGoBack()) {
        router.back();
      } else {
        const homeRuta = ROLE_INITIAL_ROUTES[userRole] || '/(cliente)/cliente_home/';
        router.replace(homeRuta);
      }
      return;
    }

    // Si no, navega a la ruta correspondiente al rol
    const ruta = ROLE_NOTIFICATION_ROUTES[userRole] || '/(cliente)/cliente_home/notificaciones';
    router.push(ruta);
  };

  return (
    <View style={{ paddingTop: dynamicPaddingTop }} className="flex-row items-center justify-between mb-4">
      {/* SECCIÓN IZQUIERDA: LOGO + TITULOS */}
      <View className="flex-row items-center flex-1 mr-3">
        <View className="w-16 h-16 rounded-full bg-primary-900/80 border-2 border-primary-400/60 justify-center items-center mr-3 shadow-md p-1 overflow-hidden shrink-0">
          <Image
            source={require('@/assets/images/logo.png')}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>
        <View className="flex-1 justify-center">
          <TextApp className="text-3xl text-accent-500 tracking-widest leading-none" fontFamily="Creepster_400Regular">HALLOBEER</TextApp>
          <View className="bg-primary-900/90 px-3 py-1 rounded-full border border-primary-400/50 flex-row items-center self-start mt-1 shadow-sm gap-1.5">
            <FontAwesome6 name={roleIcon} size={12} color={colors.accent[400]} />
            <TextApp className="text-xs text-accent-400 font-black tracking-wider uppercase">
              {roleLabel}{user?.nombre ? ` • ${user.nombre}` : ''}
            </TextApp>
          </View>
        </View>
      </View>

      {/* SECCIÓN DERECHA: NOTIFICACIONES */}
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={handleNotificationPress}
          activeOpacity={0.7}
          className="w-[50px] h-[50px] rounded-full bg-primary-800 border border-primary-500/40 justify-center items-center shadow-sm relative"
        >
          <Ionicons name="notifications-outline" size={28} color={colors.accent[500]} />

          {/* ✅ Badge de no leídas */}
          {noLeidas > 0 && (
            <View className="absolute -top-1 -right-1 bg-warning rounded-full min-w-[20px] h-[20px] items-center justify-center px-1 border-2 border-primary-900">
              <Text className="text-primary-950 text-[11px] font-black">
                {noLeidas > 99 ? '99+' : noLeidas}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}