import { useState } from 'react';
import * as Notifications from 'expo-notifications';
import { PERFILES_RAPIDOS } from '@/constants/testUsers';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CustomButton, CustomInput, TextApp, useModal } from '@/components';
import { useAuth } from '@/hooks';
import { useFonts, Creepster_400Regular } from '@expo-google-fonts/creepster';
import { FontAwesome6 } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import Constants from 'expo-constants';

// Configurar el projectId de Firebase
Notifications.setNotificationChannelAsync('default', {
  name: 'Default',
  importance: Notifications.AndroidImportance.MAX,
  vibrationPattern: [0, 250, 250, 250],
  lightColor: '#FF231F7C',
});

// Función para registrar el token
const registerForPushNotifications = async (userId) => {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Permiso de notificaciones denegado');
      return;
    }

    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    // Obtener el token PASANDO EL projectId EXPLÍCITAMENTE
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    const token = tokenData.data;
    console.log('Token de notificaciones:', token);

    const { error } = await supabase
      .from('perfiles')
      .update({ push_token: token })
      .eq('id', userId);

    if (error) {
      console.error('Error guardando token:', error);
    } else {
      console.log('Token guardado correctamente');
    }
  } catch (error) {
    console.error('Error en registro de notificaciones:', error);
  }
};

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

  const ejecutarLogin = async (emailToUse, passwordToUse) => {
    const emailClean = emailToUse.trim();
    const passClean = passwordToUse.trim();

    if (!emailClean || !passClean) {
      showAlert('Error', 'Todos los campos son obligatorios');
      return;
    }

    if (!validarEmail(emailClean)) {
      showAlert('Error', 'El correo electrónico no es válido');
      return;
    }

    setLoading(true);

    try {
      const result = await login(emailClean, passClean);

      if (result.success) {
        // REGISTRAR NOTIFICACIONES DESPUÉS DEL LOGIN
        await registerForPushNotifications(result.user.id);

        const role = result.user.rol;
        switch (role) {
          case 'admin':
          case 'supervisor':
            router.replace('/(admin)/aprobaciones/');
            break;

          case 'metre':
            router.replace('/(metre)/lista_espera/');
            break;

          case 'mozo':
            router.replace('/(mozo)/pedidos/');
            break;

          case 'cocinero':
            router.replace('/(cocina)/comidas_pendientes/');
            break;

          case 'bartender':
            router.replace('/(bartender)/bebidas_pendientes/');
            break;

          case 'cliente':
          case 'cliente_anonimo':
            router.replace('/(cliente)/cliente_home/');
            break;

          default:
            showAlert('Error', 'El usuario no tiene un perfil válido');
        }
      } else {
        showAlert('Error de Autenticación', result.error);
      }
    } catch (error) {
      showAlert('Error', 'Ocurrió un error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => ejecutarLogin(email, password);

  const handleIngresoRapido = (perfil) => {
    setEmail(perfil.email);
    setPassword(perfil.password);
    ejecutarLogin(perfil.email, perfil.password);
  };

  const getPerfilIcon = (nombre) => {
    const iconProps = { size: 16, color: "#FBF4E6" };
    switch (nombre) {
      case 'Dueño': return <FontAwesome6 name="dollar-sign" {...iconProps} />;
      case 'Supervisor': return <FontAwesome6 name="id-card" {...iconProps} />;
      case 'Metre': return <FontAwesome6 name="stopwatch" {...iconProps} />;
      case 'Mozo': return <FontAwesome6 name="qrcode" {...iconProps} />;
      case 'Cocinero': return <FontAwesome6 name="utensils" {...iconProps} />;
      case 'Cantinero': return <FontAwesome6 name="beer-mug-empty" {...iconProps} />;
      case 'Cliente': return <FontAwesome6 name="user" {...iconProps} />;
      default: return <FontAwesome6 name="user" {...iconProps} />;
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 36 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* LOGO SUPERIOR Y TÍTULOS */}
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-2xl bg-primary-800 border border-primary-400/60 items-center justify-center mb-3 shadow-lg">
            <Image
              source={require('../../assets/images/logo.png')}
              className="w-11 h-11"
              resizeMode="contain"
            />
          </View>

          <TextApp
            className="text-5xl tracking-widest text-accent-500 text-center mb-1"
            fontFamily="Creepster_400Regular">
            HALLOBEER
          </TextApp>

          <TextApp className="text-[11px] font-bold text-bone-300 uppercase tracking-widest text-center">
            RESTOBAR • EXPERIENCIA CERVECERA
          </TextApp>
        </View>

        {/* TARJETA DEL FORMULARIO */}
        <View className="bg-primary-700/90 border border-primary-400/50 rounded-3xl p-5 mb-6 shadow-2xl">
          <CustomInput
            label="Correo electrónico"
            icon={<FontAwesome6 name="envelope" size={18} color="#8FD943" />}
            placeholder="ejemplo@hallobeer.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <CustomInput
            label="Contraseña"
            labelRight={
              <TouchableOpacity onPress={() => showAlert('Recuperación de Clave', 'Contacta al supervisor para restablecer tu contraseña.')}>
                <TextApp className="text-xs font-bold text-accent-400">¿Olvidaste tu clave?</TextApp>
              </TouchableOpacity>
            }
            icon={<FontAwesome6 name="lock" size={18} color="#8FD943" />}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
          />

          <CustomButton
            textContent="Ingresar como anónimo"
            variant="outline"
            size="sm"
            containerClassName="mt-4 mb-2 border-secondary-400"
            textClassName="text-secondary-400"
            onPress={() => router.push('/(auth)/anonimo')}
            disabled={loading}
          />

          <CustomButton
            textContent="Ingresar →"
            variant="primary"
            size="lg"
            containerClassName="mt-2"
            onPress={handleLogin}
            disabled={loading}
            loading={loading}
          />

          <View className="flex-row items-center justify-center mt-6">
            <TextApp className="text-[16px] text-bone-300/80 font-body mr-2">
              ¿No tienes cuenta?
            </TextApp>
            <CustomButton
              textContent="Registrarse"
              variant="secondary"
              size="sm"
              onPress={() => router.push('/(auth)/registroCliente')}
            />
          </View>
        </View>

        {/* SECCIÓN DE INGRESO RÁPIDO */}
        <View className="flex-row items-center my-3 px-2">
          <View className="flex-1 h-[1px] bg-primary-400/30" />
          <TextApp className="mx-3 text-xs font-bold text-accent-500 uppercase tracking-wider text-center">
            INGRESO RÁPIDO POR PERFIL
          </TextApp>
          <View className="flex-1 h-[1px] bg-primary-400/30" />
        </View>

        <View className="flex-row flex-wrap justify-between gap-y-2.5 mb-6">
          {PERFILES_RAPIDOS.map((perfil, index) => {
            const isCliente = perfil.nombre === 'Cliente';
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleIngresoRapido(perfil)}
                activeOpacity={0.8}
                className={`${isCliente ? 'w-full' : 'w-[48%]'} bg-secondary-600 border border-secondary-400/60 rounded-full py-3 px-4 flex-row items-center justify-center gap-2 shadow-sm`}
              >
                {getPerfilIcon(perfil.nombre)}
                <TextApp className="text-bone-100 font-bold text-sm">
                  {perfil.nombre}
                </TextApp>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* BOTÓN DEV ENV Y FOOTER */}
        <TouchableOpacity
          onPress={() => router.replace('/test')}
          className="self-center bg-primary-800/90 border border-primary-400/60 rounded-full px-5 py-2 mb-6"
        >
          <TextApp className="text-xs font-bold text-accent-400 tracking-wider">
            &gt;_ DEV ENV
          </TextApp>
        </TouchableOpacity>

        <TextApp className="text-[11px] text-bone-300/60 text-center font-body">
          HalloBeer Mobile App • v2.4.0
        </TextApp>
      </ScrollView>

      <ModalComponent />
    </KeyboardAvoidingView>
  );
}