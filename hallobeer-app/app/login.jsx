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
import { InputApp } from './components/input';
import { TextApp } from './components/text';
import { CardApp } from './components/card';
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

    setTimeout(async () => {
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
        <TextApp 
          className="text-6xl tracking-widest text-[#2b9e82] text-center mb-5"
          fontFamily="Creepster_400Regular">
          Hallobeer
        </TextApp>

        <View className="mb-6">
          <InputApp
            placeholder="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <InputApp
            placeholder="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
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
            <TextApp className="text-sm text-[#2b9e82] text-center mb-4">
              — Ingreso rápido —
            </TextApp>
            <CardApp className="flex-row flex-wrap justify-center gap-1.5">
              {PERFILES_RAPIDOS.map((perfil, index) => (
                <ButtonApp
                  key={index}
                  textContent={perfil.nombre}
                  onPress={() => handleIngresoRapido(perfil)}
                />
              ))}
            </CardApp>
          </>
        )}

        <ButtonApp 
          textContent={"dev"}
          onPress={() => router.replace('/test')}
        />

      </ScrollView>
    </KeyboardAvoidingView>
  );
}