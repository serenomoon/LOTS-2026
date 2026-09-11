import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks';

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
    <View style={{ paddingTop: dynamicPaddingTop }} className="flex-row items-center justify-between mb-3">
      {/* SECCIÓN IZQUIERDA: LOGO + TITULOS */}
      <View className="flex-row items-center flex-1 mr-2">
        <View className="w-9 h-9 rounded-full bg-primary-800 border border-primary-400/60 justify-center items-center mr-2">
          <Text className="text-lg">🍺</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-x-1.5 flex-wrap">
            <Text className="text-base font-extrabold text-accent-500 font-display tracking-wider">HALLOBEER</Text>
            <View className="bg-primary-800 px-1.5 py-0.5 rounded border border-primary-500/40">
              <Text className="text-[10px] text-primary-300 font-bold">RESTOBAR</Text>
            </View>
          </View>
          <Text className="text-xs font-semibold text-bone-300 tracking-wider" numberOfLines={1}>
            {displaySubtitle}
          </Text>
        </View>
      </View>

      {/* SECCIÓN DERECHA: BADGE DE ROL + NOTIFICACIONES */}
      <View className="flex-row items-center gap-x-1.5">
        <View className="bg-primary-800 px-2.5 py-1 rounded-full border border-primary-400/40 flex-row items-center">
          <Text className="text-xs mr-1">{emoji}</Text>
          <Text className="text-xs font-bold text-bone-100">{roleLabel}</Text>
        </View>
        <TouchableOpacity
          onPress={onNotificationPress}
          activeOpacity={0.7}
          className="w-8 h-8 rounded-full bg-primary-800 border border-primary-500/40 justify-center items-center"
        >
          <Ionicons name="notifications-outline" size={17} color="#8FD943" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
