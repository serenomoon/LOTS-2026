import { View, Text, TouchableOpacity } from 'react-native';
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
  const { user, getUserRoleLabel } = useAuth();

  const userRole = user?.rol || 'cliente';
  const roleLabel = getUserRoleLabel() || 'Usuario';
  const emoji = ROLE_EMOJIS[userRole] || '🍺';
  const displaySubtitle = subtitle || DEFAULT_SUBTITLES[userRole] || 'RESTOBAR';

  return (
    <View className="flex-row items-center justify-between mb-4">
      {/* SECCIÓN IZQUIERDA: LOGO + TITULOS */}
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-primary-800 border border-primary-400 justify-center items-center mr-2.5">
          <Text className="text-xl">🍺</Text>
        </View>
        <View>
          <View className="flex-row items-center gap-x-1.5">
            <Text className="text-lg font-bold text-accent-500 font-display">HALLOBEER</Text>
            <View className="bg-primary-800 px-1.5 py-0.5 rounded border border-primary-500/40">
              <Text className="text-[9px] text-primary-300 font-bold">RESTOBAR</Text>
            </View>
          </View>
          <Text className="text-xs font-bold text-primary-300 tracking-wider">
            {displaySubtitle}
          </Text>
        </View>
      </View>

      {/* SECCIÓN DERECHA: BADGE DE ROL + NOTIFICACIONES */}
      <View className="flex-row items-center gap-x-2">
        <View className="bg-primary-800 px-2.5 py-1 rounded-full border border-primary-400/40 flex-row items-center">
          <Text className="text-xs mr-1">{emoji}</Text>
          <Text className="text-xs font-bold text-bone-100">{roleLabel}</Text>
        </View>
        <TouchableOpacity
          onPress={onNotificationPress}
          activeOpacity={0.7}
          className="w-9 h-9 rounded-full bg-primary-800 border border-primary-500/40 justify-center items-center"
        >
          <Ionicons name="notifications-outline" size={18} color="#2b9e82" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
