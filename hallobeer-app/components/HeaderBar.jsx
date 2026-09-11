import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks';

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
        <View className="w-11 h-11 rounded-full bg-primary-800 border border-primary-400/60 justify-center items-center mr-2.5 shadow-sm">
          <Text className="text-xl">🍺</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-x-2 flex-wrap mb-0.5">
            <Text className="text-xl font-extrabold text-accent-500 font-display tracking-widest">HALLOBEER</Text>
            <View className="bg-primary-800 px-2 py-0.5 rounded-md border border-primary-500/40">
              <Text className="text-xs text-primary-300 font-bold tracking-wider">RESTOBAR</Text>
            </View>
          </View>
          <Text className="text-sm font-bold text-bone-300 tracking-wider" numberOfLines={1}>
            {displaySubtitle}
          </Text>
        </View>
      </View>

      {/* SECCIÓN DERECHA: BADGE DE ROL + NOTIFICACIONES */}
      <View className="flex-row items-center gap-x-2">
        <View className="bg-primary-800 px-3 py-1.5 rounded-full border border-primary-400/40 flex-row items-center shadow-sm">
          <Text className="text-sm mr-1">{emoji}</Text>
          <Text className="text-sm font-bold text-bone-100">{roleLabel}</Text>
        </View>
        <TouchableOpacity
          onPress={onNotificationPress}
          activeOpacity={0.7}
          className="w-10 h-10 rounded-full bg-primary-800 border border-primary-500/40 justify-center items-center shadow-sm"
        >
          <Ionicons name="notifications-outline" size={22} color={colors.accent[500]} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
