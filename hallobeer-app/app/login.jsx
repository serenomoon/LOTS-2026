import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
//Acá tenemos el array de Usuarios y Contraseñas para el autocompletado de los botones rápidos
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

export default function LoginScreen() {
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

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error de Autenticación', error.message);
      return;
    }

    const nombreUsuario = data.user.email;

    router.replace({
      pathname: '/(tabs)',
      params: { nombre: nombreUsuario }
    });
  };


  const handleIngresoRapido = (perfil) => {
    setEmail(perfil.email);
    setPassword(perfil.password);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#38055b]"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 30, paddingVertical: 40 }}>
        <Text className="text-4xl font-bold text-[#2b9e82] text-center mb-1">
          Hallobeer
        </Text>
        <Text className="text-lg text-[#2b9e82] text-center mb-9">
          Iniciar Sesión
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

        {__DEV__ && (
          <>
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
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}