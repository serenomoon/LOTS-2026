import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      router.replace('/login');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-[#E8D5B7] justify-center items-center">
      <Animated.View 
        style={[
          { alignItems: 'center' }, 
          { opacity: fadeAnim }, 
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        <Image 
          source={require('../assets/images/logo.png')} 
          style={{ width: width * 0.35, height: height * 0.2 }} 
          resizeMode="contain" 
        />
        <Text className="text-3xl font-bold text-[#5D4037] mt-5">
          Hallobeer
        </Text>
        <Text className="text-lg text-[#795548] mb-7.5">
          2026
        </Text>
        <Text className="text-sm text-[#5D4037] text-center leading-[22px] font-medium">
          Fernández I., Saulo {'\n'}
          Castellano G., Axel {'\n'}
          Rumie V., Nicolas {'\n'}
          Espósito, Franco M.
        </Text>
      </Animated.View>
    </View>
  );
}