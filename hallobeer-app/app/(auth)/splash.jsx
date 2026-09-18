import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Dimensions, Easing } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';
import { splashSound } from '../_layout';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Creepster_400Regular,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Animación del logo
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.4,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // ✅ Sonido con delay
    const soundTimer = setTimeout(() => {
      splashSound.play();
    }, 1700); // 👈 Cambiá este número según cuándo querés que suene

    // Navegar al login
    const navigationTimer = setTimeout(() => {
      router.replace('/login');
    }, 4000);

    return () => {
      clearTimeout(soundTimer);      // ✅ Limpiar el timer del sonido
      clearTimeout(navigationTimer);
      splashSound.seekTo(0);
      splashSound.pause();
    };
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
          source={require('../../assets/images/animacion_splash.webp')}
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