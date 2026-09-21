import { useState, useRef, useEffect } from 'react';
import { View, TextInput, Text, TouchableOpacity, Animated, Easing, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const tailwindConfig = require('../../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

export function SearchBar({
  value = '',
  onChangeText,
  placeholder = 'Buscar...',
  onClear,
  containerClassName = 'bg-primary-800/80 border border-primary-500/40 rounded-xl px-3.5 py-2.5 flex-row items-center mb-4 shadow-sm',
  inputClassName = 'flex-1 text-lg text-bone-100 font-body p-0',
  placeholderTextColor = colors.primary[100],
  iconColor = colors.accent[500],
  iconSize = 20,
  iconName = 'search',
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);

  const translateX = useRef(new Animated.Value(0)).current;
  const inputRef = useRef(null);

  const safeValue = value ?? '';
  const showMarquee = !isFocused && safeValue === '' && placeholder.length > 0;

  // Distancia exacta para detener el desplazamiento justo en la última letra
  const scrollDistance = containerWidth > 0 && contentWidth > containerWidth
    ? (contentWidth - containerWidth)
    : 0;

  useEffect(() => {
    if (!showMarquee || scrollDistance <= 5) {
      translateX.setValue(0);
      return;
    }

    const duration = Math.max(2500, scrollDistance * 35);

    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(1200),
        Animated.timing(translateX, {
          toValue: -scrollDistance,
          duration: duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
      translateX.setValue(0);
    };
  }, [showMarquee, scrollDistance, placeholder]);

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChangeText) {
      onChangeText('');
    }
  };

  return (
    <View className={containerClassName}>
      {/* Medidor invisible de ancho real del texto */}
      <View
        style={{ position: 'absolute', opacity: 0, flexDirection: 'row' }}
        pointerEvents="none"
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0) setContentWidth(w);
        }}
      >
        <Text className={inputClassName}>{placeholder}</Text>
      </View>

      <Ionicons
        name={iconName}
        size={iconSize}
        color={iconColor}
        style={{ marginRight: 10 }}
      />

      <Pressable
        className="flex-1 flex-row items-center relative overflow-hidden h-8"
        onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
        onPress={() => inputRef.current?.focus()}
      >
        <TextInput
          ref={inputRef}
          value={safeValue}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={showMarquee ? '' : placeholder}
          placeholderTextColor={placeholderTextColor}
          className={`${inputClassName} w-full`}
        />

        {showMarquee && (
          <View
            className="absolute left-0 top-0 bottom-0 right-0 justify-center overflow-hidden"
            pointerEvents="none"
          >
            <Animated.View
              style={{
                transform: [{ translateX }],
                flexDirection: 'row',
                alignItems: 'center',
                width: Math.max(contentWidth + 20, containerWidth),
              }}
            >
              <Text
                style={{ color: placeholderTextColor }}
                className={inputClassName}
                numberOfLines={1}
              >
                {placeholder}
              </Text>
            </Animated.View>
          </View>
        )}
      </Pressable>

      {safeValue.length > 0 && (
        <TouchableOpacity onPress={handleClear} activeOpacity={0.7} className="ml-2">
          <Ionicons name="close-circle" size={iconSize} color={iconColor} />
        </TouchableOpacity>
      )}
    </View>
  );
}
