// components/HeaderBar.jsx
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // ✅ Agregar
import { useAuth } from '../hooks/useAuth';
import { useNotificaciones } from '@/context/NotificationContext';
import { TextApp } from './text';

const tailwindConfig = require('../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

const ROLE_EMOJIS = {
  admin: '👑',
  dueño: '👑',
  supervisor: '🛡️',
  cocinero: '👨‍🍳',
  mozo: '🤵',
  bartender: '🍹',
  metre: '📋',
  cliente: '👤',
};

const DEFAULT_SUBTITLES = {
  admin: 'PANEL DE ADMINISTRACIÓN',
  dueño: 'PANEL DE ADMINISTRACIÓN',
  supervisor: 'GESTIÓN DE SUPERVISIÓN',
  cocinero: 'PANEL DE COCINA',
  mozo: 'GESTIÓN DE PEDIDOS',
  bartender: 'BARRA DE BEBIDAS',
  metre: 'GESTIÓN DE RECEPCIÓN',
  cliente: 'EXPERIENCIA RESTOBAR',
};

// ✅ Mapeo de rol → ruta de notificaciones
const RUTAS_NOTIFICACIONES = {
  admin: '/(admin)/notificaciones',
  dueño: '/(admin)/notificaciones',
  supervisor: '/(admin)/notificaciones',
  cocinero: '/(cocina)/notificaciones',
  mozo: '/(mozo)/notificaciones',
  bartender: '/(bartender)/notificaciones',
  metre: '/(metre)/notificaciones',
  cliente: '/(cliente)/cliente_home/notificaciones',
};

export function HeaderBar({ subtitle, onNotificationPress }) {
  const insets = useSafeAreaInsets();
  const router = useRouter(); // ✅ Hook de navegación
  const { user, getUserRoleLabel } = useAuth();
  const { noLeidas } = useNotificaciones(); // ✅ Badge de no leídas

  const userRole = user?.rol || 'cliente';
  const roleLabel = getUserRoleLabel() || 'Usuario';
  const emoji = ROLE_EMOJIS[userRole] || '🍺';
  const displaySubtitle = subtitle || DEFAULT_SUBTITLES[userRole] || 'RESTOBAR';

  const dynamicPaddingTop = Math.max(insets.top, 12);

  // ✅ Manejar click en notificaciones
  const handleNotificationPress = () => {
    // Si viene una función personalizada, la usa
    if (onNotificationPress) {
      onNotificationPress();
      return;
    }

    // Si no, navega a la ruta correspondiente al rol
    const ruta = RUTAS_NOTIFICACIONES[userRole] || '/(cliente)/cliente_home/notificaciones';
    router.push(ruta);
  };

  return (
    <View style={{ paddingTop: dynamicPaddingTop }} className="flex-row items-center justify-between mb-4">
      {/* SECCIÓN IZQUIERDA: LOGO + TITULOS */}
      <View className="flex-row items-center flex-1 mr-3">
        <View className="w-11 h-11 rounded-full bg-primary-800 border border-primary-400/60 justify-center items-center mr-2.5 shadow-sm p-1.5 overflow-hidden">
          <Image
            source={require('../assets/images/logo.png')}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-x-2 flex-wrap mb-0.5">
            <TextApp className="text-2xl text-accent-500 tracking-widest" fontFamily="Creepster_400Regular">HALLOBEER</TextApp>
            <View className="bg-primary-800 px-2 py-0.5 rounded-md border border-primary-500/40 flex-row items-center shadow-sm">
              <Text className="text-xs mr-1">{emoji}</Text>
              <TextApp className="text-[12px] text-accent-400 font-bold tracking-wider uppercase">{roleLabel}</TextApp>
            </View>
          </View>
          <TextApp className="text-[14px] font-bold text-bone-300 tracking-wider" numberOfLines={1}>
            {displaySubtitle}
          </TextApp>
        </View>
      </View>

      {/* SECCIÓN DERECHA: NOTIFICACIONES */}
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={handleNotificationPress}
          activeOpacity={0.7}
          className="w-[40px] h-[40px] rounded-full bg-primary-800 border border-primary-500/40 justify-center items-center shadow-sm relative"
        >
          <Ionicons name="notifications-outline" size={22} color={colors.accent[500]} />
          
          {/* ✅ Badge de no leídas */}
          {noLeidas > 0 && (
            <View className="absolute -top-1 -right-1 bg-halloween rounded-full min-w-[18px] h-[18px] items-center justify-center px-1 border-2 border-primary-800">
              <Text className="text-bone-100 text-[10px] font-bold">
                {noLeidas > 99 ? '99+' : noLeidas}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}