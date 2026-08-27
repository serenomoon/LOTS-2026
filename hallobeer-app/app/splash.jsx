import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, StyleSheet, Dimensions } from 'react-native';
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
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <Image source={require('../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Hallobeer</Text>
        <Text style={styles.subtitle}>2026</Text>
        <Text style={styles.names}>
          Fernández I., Saulo {'\n'}
          Castellano G., Axel {'\n'}
          Rumie V., Nicolas {'\n'}
          Espósito, Franco M.
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8D5B7', justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center' },
  logo: { width: width * 0.35, height: height * 0.2 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#5D4037', marginTop: 20 },
  subtitle: { fontSize: 18, color: '#795548', marginBottom: 30 },
  names: { fontSize: 14, color: '#5D4037', textAlign: 'center', lineHeight: 22, fontWeight: '500' },
});