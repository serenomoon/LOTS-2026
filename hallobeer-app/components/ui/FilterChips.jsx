import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from './text';

export function FilterChips({ options = [], selectedId, onSelect, containerClassName = "mb-4" }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className={`grow-0 ${containerClassName}`}
      contentContainerStyle={{ paddingRight: 16, paddingTop: 4, paddingBottom: 8, alignItems: 'center' }}
    >
      {options.map((item) => {
        const isSelected = selectedId === item.id;
        const chipColor = item.color || '#8FD943';

        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            onPress={() => onSelect && onSelect(item.id)}
            className={`flex-row items-center px-4 h-12 rounded-xl mr-2.5 border-2 shadow-sm ${
              isSelected
                ? 'border-white/50'
                : 'bg-primary-700/80 border-primary-500/30'
            }`}
            style={isSelected ? { backgroundColor: chipColor } : {}}
          >
            {item.icon && (
              <FontAwesome6
                name={item.icon}
                size={16}
                color={isSelected ? '#fff' : '#9ca3af'}
                style={{ marginRight: 8 }}
              />
            )}

            <TextApp className={`font-black text-sm ${isSelected ? 'text-white' : 'text-bone-200'}`}>
              {item.label}
            </TextApp>

            {item.count !== undefined && (
              <View
                className={`ml-2 px-2.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-black/25' : 'bg-primary-900/60'
                }`}
              >
                <TextApp className={`text-xs font-black ${isSelected ? 'text-white' : 'text-accent-400'}`}>
                  {item.count}
                </TextApp>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
