import { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export function AnimatedTabIcon({ name, color, focused, size = 20 }) {
  const scaleValue = useRef(new Animated.Value(focused ? 1.15 : 1)).current;
  const opacityValue = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    if (focused) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {}

      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1.18,
          friction: 4,
          tension: 90,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          friction: 5,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [focused]);

  return (
    <View className="items-center justify-center relative py-0.5">
      {/* Ícono animado con rebote elástico */}
      <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
        <FontAwesome6 name={name} size={size} color={color} />
      </Animated.View>
    </View>
  );
}
