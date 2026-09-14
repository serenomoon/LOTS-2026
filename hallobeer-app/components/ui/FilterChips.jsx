import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

export function FilterChips({ options = [], selectedId, onSelect, containerClassName = "mb-4" }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className={`flex-row ${containerClassName}`}
    >
      {options.map((item) => {
        const isSelected = selectedId === item.id;
        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            onPress={() => onSelect && onSelect(item.id)}
            className={`flex-row items-center px-4 py-2 rounded-xl mr-2.5 border ${
              isSelected
                ? 'bg-primary-500 border-primary-400 shadow-md'
                : 'bg-primary-800/80 border-primary-500/30'
            }`}
          >
            <Text className={`font-bold text-xs ${isSelected ? 'text-white' : 'text-primary-300'}`}>
              {item.label}
            </Text>

            {item.count !== undefined && (
              <View
                className={`ml-2 px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-white/20' : 'bg-primary-700'
                }`}
              >
                <Text className={`text-[10px] font-bold ${isSelected ? 'text-white' : 'text-primary-300'}`}>
                  {item.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
