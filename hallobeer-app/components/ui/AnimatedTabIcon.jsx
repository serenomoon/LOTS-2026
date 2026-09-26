import { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export function AnimatedTabIcon({ name, color, focused, size = 20 }) {
  const scaleValue = useRef(new Animated.Value(focused ? 1.18 : 1)).current;
  const translateYValue = useRef(new Animated.Value(focused ? -2 : 0)).current;

  useEffect(() => {
    if (focused) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {}

      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1.18,
          friction: 4,
          tension: 110,
          useNativeDriver: true,
        }),
        Animated.spring(translateYValue, {
          toValue: -2,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.spring(translateYValue, {
          toValue: 0,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [focused]);

  return (
    <View className="items-center justify-center relative py-0.5">
      <Animated.View
        style={{
          transform: [{ scale: scaleValue }, { translateY: translateYValue }],
        }}
      >
        <FontAwesome6 name={name} size={size} color={color} />
      </Animated.View>
    </View>
  );
}
