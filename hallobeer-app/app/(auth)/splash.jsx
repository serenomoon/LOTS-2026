import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Creepster_400Regular,
  });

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

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View className="flex-1 bg-[#38055B] justify-center items-center relative">
      
      <Animated.View 
        style={[
          { alignItems: 'center' }, 
          { opacity: fadeAnim }, 
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        <Image 
          source={require('../../assets/images/logo.png')} 
          style={{ width: width * 0.6, height: width * 0.6 }} 
          resizeMode="contain" 
        />
        
        <Text 
          className="text-6xl tracking-widest text-[#329d83] my-1"
          style={{ fontFamily: 'Creepster_400Regular' }}
        >
          Hallobeer
        </Text>
      </Animated.View>

      <Animated.View 
        className="absolute bottom-12 w-full items-center" 
        style={{ opacity: fadeAnim }}
      >
        <Text className="text-2xl font-fredoka-light text-[#ffffff] text-center leading-8 opacity-80">
          Fernández I., Saulo {'\n'}
          Castellano G., Axel {'\n'}
          Rumie V., Nicolas {'\n'}
          Espósito, Franco M.
        </Text>
      </Animated.View>

    </View>
  );
}