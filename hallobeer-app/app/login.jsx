import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';

const PERFILES_RAPIDOS = [
  { nombre: 'Dueño', email: 'dueno@hallobeer.com', password: '123456' },
  { nombre: 'Supervisor', email: 'supervisor@hallobeer.com', password: '123456' },
  { nombre: 'Metre', email: 'metre@hallobeer.com', password: '123456' },
  { nombre: 'Mozo', email: 'mozo@hallobeer.com', password: '123456' },
  { nombre: 'Cocinero', email: 'cocinero@hallobeer.com', password: '123456' },
  { nombre: 'Cantinero', email: 'cantinero@hallobeer.com', password: '123456' },
  { nombre: 'Cliente', email: 'cliente@hallobeer.com', password: '123456' },
];

export default function LoginScreen() {

  const [fontsLoaded] = useFonts({
    Creepster_400Regular,
  });

  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (!validarEmail(email.trim())) {
      Alert.alert('Error', 'El correo electrónico no es válido');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const usuarioEncontrado = PERFILES_RAPIDOS.find(perfil => perfil.email === email.trim());
      const nombreUsuario = usuarioEncontrado ? usuarioEncontrado.nombre : 'Usuario';
      
      setLoading(false);
      router.replace({
        pathname: '/(tabs)',
        params: {nombre: nombreUsuario}
      });
    }, 1500);
  };

  const handleIngresoRapido = (perfil) => {
    setEmail(perfil.email);
    setPassword(perfil.password);
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <KeyboardAvoidingView 
      className="flex-1 bg-[#38055b]" 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 30, paddingVertical: 40 }}>
        <Text 
          className="text-6xl tracking-widest text-[#2b9e82] text-center mb-5"
          style={{ fontFamily: 'Creepster_400Regular' }}
        >
          Hallobeer
        </Text>

        <View className="mb-6">
          <TextInput
            className="bg-white rounded-xl p-4 mb-4 text-base border border-[#D7CCC8] text-[#3E2723]"
            placeholder="Correo electrónico"
            placeholderTextColor="#000000"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            className="bg-white rounded-xl p-4 mb-4 text-base border border-[#D7CCC8] text-[#3E2723]"
            placeholder="Contraseña"
            placeholderTextColor="#000000"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity 
            className="bg-[#ab57a8] rounded-xl p-4 items-center mt-1"
            onPress={handleLogin} 
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white text-lg font-bold">Ingresar</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text className="text-sm text-[#2b9e82] text-center mb-4">
          — Ingreso rápido —
        </Text>

        <View className="flex-row flex-wrap justify-center gap-1.5">
          {PERFILES_RAPIDOS.map((perfil, index) => (
            <TouchableOpacity 
              key={index} 
              className="bg-[#ab57a8] px-3.5 py-2 rounded-full m-0.5"
              onPress={() => handleIngresoRapido(perfil)}
            >
              <Text className="text-[#ffffff] text-xs font-semibold">
                {perfil.nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}