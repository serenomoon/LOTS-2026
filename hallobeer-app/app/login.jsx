// login.jsx
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { PERFILES_RAPIDOS } from '../constants/testUsers';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CustomButton } from '../components/CustomButton';
import { InputApp } from '../components/input';
import { TextApp } from '../components/text';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';
import { useModal } from '../components/modal';

export default function LoginScreen() {
  const [fontsLoaded] = useFonts({
    Creepster_400Regular,
  });

  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { showAlert, showConfirm, ModalComponent } = useModal();

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const realizarLogin = async () => {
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
        showAlert('Error de Autenticación', error.message);
        return;
      }

      router.replace({
        pathname: '/(tabs)',
        params: { nombre: nombreUsuario }
      });
    }, 1500);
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

    // Ejemplo de modal con confirm pa lo pibe
    // showConfirm(
    //   'Confirmar',
    //   '¿Estás seguro de que quieres iniciar sesión con esta cuenta?',
    //   () => {
    //     console.log('Usuario aceptó');
    //     realizarLogin();
    //   },
    //   () => {
    //     console.log('Usuario canceló');
    //   }
    // );
    realizarLogin();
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

          <CustomButton
            textContent="Ingresar"
            variant="secondary"
            size="lg"
            containerClassName="mt-1"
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
            <View className="flex-row flex-wrap justify-center gap-1.5">
              {PERFILES_RAPIDOS.map((perfil, index) => (
                <CustomButton
                  key={index}
                  textContent={perfil.nombre}
                  variant="primary"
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