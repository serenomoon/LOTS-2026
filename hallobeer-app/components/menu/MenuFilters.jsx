import { View, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { TextApp } from '@/components';
import { FILTROS_MENU } from '@/constants/menuConstants';

export function MenuFilters({ filtro, onChangeFiltro }) {
  const handlePress = (id) => {
    onChangeFiltro(id);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}
  };

  return (
    <View className="flex-row gap-2 px-4 pb-3">
      {FILTROS_MENU.map((f) => {
        const activo = filtro === f.id;
        return (
          <TouchableOpacity
            key={f.id}
            onPress={() => handlePress(f.id)}
            className={`flex-1 py-2.5 rounded-xl border-2 flex-row items-center justify-center ${
              activo
                ? 'bg-accent-500 border-accent-500'
                : 'bg-primary-700/60 border-primary-500/30'
            }`}
          >
            <FontAwesome6
              name={f.icon}
              size={13}
              color={activo ? '#280C36' : '#9ca3af'}
            />
            <TextApp
              className={`ml-2 text-sm font-bold ${
                activo ? 'text-primary-900' : 'text-gray-300'
              }`}
            >
              {f.label}
            </TextApp>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}