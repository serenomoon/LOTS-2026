import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { PERFILES_RAPIDOS } from '../constants/testUsers';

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
import { ButtonApp } from './components/button';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';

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

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (!validarEmail(email.trim())) {
      Alert.alert('Error', 'El correo electrónico no es válido');
      return;
    }

    setLoading(true);

    setTimeout( async() => {
      const usuarioEncontrado = PERFILES_RAPIDOS.find(perfil => perfil.email === email.trim());
      const nombreUsuario = usuarioEncontrado ? usuarioEncontrado.nombre : 'Usuario';

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      setLoading(false);

      if (error) {
        Alert.alert('Error de Autenticación', error.message);
        return;
      }

      // const emailUsuario = data.user.email;

      router.replace({
        pathname: '/(tabs)',
        params: { nombre: nombreUsuario }
      })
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

          <ButtonApp
            textContent="Ingresar"
            containerClassName="bg-[#ab57a8] p-4 mt-1 rounded-xl items-center"
            textClassName="text-white text-lg font-bold"
            onPress={handleLogin}
            disabled={loading}
            loading={loading}
          />
        </View>

        {__DEV__ && (
          <>
            <Text className="text-sm text-[#2b9e82] text-center mb-4">
              — Ingreso rápido —
            </Text>

            <View className="flex-row flex-wrap justify-center gap-1.5">
              {PERFILES_RAPIDOS.map((perfil, index) => (
                <ButtonApp
                  key={index}
                  textContent={perfil.nombre}
                  onPress={() => handleIngresoRapido(perfil)}
                />
              ))}
            </View>
          </>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}