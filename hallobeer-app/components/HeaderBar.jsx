import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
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

export function HeaderBar({ subtitle, onNotificationPress }) {
  const insets = useSafeAreaInsets();
  const { user, getUserRoleLabel } = useAuth();

  const userRole = user?.rol || 'cliente';
  const roleLabel = getUserRoleLabel() || 'Usuario';
  const emoji = ROLE_EMOJIS[userRole] || '🍺';
  const displaySubtitle = subtitle || DEFAULT_SUBTITLES[userRole] || 'RESTOBAR';

  const dynamicPaddingTop = Math.max(insets.top, 12);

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
          onPress={onNotificationPress}
          activeOpacity={0.7}
          className="w-[40px] h-[40px] rounded-full bg-primary-800 border border-primary-500/40 justify-center items-center shadow-sm"
        >
          <Ionicons name="notifications-outline" size={22} color={colors.accent[500]} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
