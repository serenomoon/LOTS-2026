import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { PERFILES_RAPIDOS } from '../../constants/testUsers';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CustomButton } from '../../components/CustomButton';
import { CustomInput } from '../../components/CustomInput';
import { TextApp } from '../../components/text';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';
import { useModal } from '../../components/modal';
import { useAuth } from '../../hooks/useAuth';

export default function LoginScreen() {
  const [fontsLoaded] = useFonts({
    Creepster_400Regular,
  });

  const router = useRouter();
  const { login } = useAuth(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { showAlert, showConfirm, ModalComponent } = useModal();

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showAlert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (!validarEmail(email.trim())) {
      showAlert('Error', 'El correo electrónico no es válido');
      return;
    }

    setLoading(true);

    try {
      const result = await login(email, password);
      
      if (result.success) {
        router.replace('/(tabs)');
      } else {
        showAlert('Error de Autenticación', result.error);
      }
    } catch (error) {
      showAlert('Error', 'Ocurrió un error al iniciar sesión');
    } finally {
      setLoading(false);
    }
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
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 30, paddingVertical: 40 }}>
        <TextApp
          className="text-6xl tracking-widest text-accent-500 text-center mb-5"
          fontFamily="Creepster_400Regular">
          Hallobeer
        </TextApp>

        <View className="mb-6">
          <CustomInput
            icon="📧"
            placeholder="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <CustomInput
            icon="🔒"
            placeholder="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
          />

          <CustomButton
            textContent="Ingresar"
            variant="primary"
            size="lg"
            containerClassName="mt-2"
            onPress={handleLogin}
            disabled={loading}
            loading={loading}
          />
        </View>

        {__DEV__ && (
          <>
            <TextApp className="text-sm text-accent-500 font-bold text-center mb-4">
              — Ingreso rápido —
            </TextApp>
            <View className="flex-row flex-wrap justify-center gap-1.5">
              {PERFILES_RAPIDOS.map((perfil, index) => (
                <CustomButton
                  key={index}
                  textContent={perfil.nombre}
                  variant="secondary"
                  size="sm"
                  onPress={() => handleIngresoRapido(perfil)}
                />
              ))}
            </View>
          </>
        )}

        <CustomButton
          textContent="dev"
          variant="outline"
          size="sm"
          containerClassName="mt-4 self-center"
          onPress={() => router.replace('/test')}
        />
      </ScrollView>

      <ModalComponent />
    </KeyboardAvoidingView>
  );
}