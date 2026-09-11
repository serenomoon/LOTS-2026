import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function SearchBar({
  value = '',
  onChangeText,
  placeholder = 'Buscar...',
  onClear,
  containerClassName = 'bg-primary-800/80 border border-primary-500/40 rounded-xl px-3.5 py-2.5 flex-row items-center mb-4 shadow-sm',
  inputClassName = 'flex-1 text-base text-bone-100 font-body p-0',
  placeholderTextColor = '#9ca3af',
  iconColor = '#9ca3af',
  iconSize = 20,
}) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChangeText) {
      onChangeText('');
    }
  };

  return (
    <View className={containerClassName}>
      <Ionicons
        name="search-outline"
        size={iconSize}
        color={iconColor}
        style={{ marginRight: 10 }}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        className={inputClassName}
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={handleClear} activeOpacity={0.7}>
          <Ionicons name="close-circle" size={iconSize} color={iconColor} />
        </TouchableOpacity>
      )}
    </View>
  );
}
