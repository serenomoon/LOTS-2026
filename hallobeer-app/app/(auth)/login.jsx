import { useState, useRef, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { PERFILES_RAPIDOS, getRoleTheme, ROLE_INITIAL_ROUTES, getPerfilIcon } from '@/constants';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CustomButton, CustomInput, TextApp, useModal } from '@/components';
import { useAuth } from '@/hooks';
import { supabase } from '@/lib/supabase';
import { FontAwesome6, FontAwesome5 } from '@expo/vector-icons';
import { actualizarPushTokenPerfil, iniciarSesionConGoogle } from '@/services';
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

    await actualizarPushTokenPerfil(userId, token);
    console.log('Token guardado correctamente');
  } catch (error) {
    console.error('Error en registro de notificaciones:', error);
  }
};

export default function LoginScreen() {
  const router = useRouter();
  const { login, logout, refreshSession } = useAuth();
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

      // ✅ Si el login falla por estado pendiente/rechazado
      if (!result.success && result.estado) {
        if (result.estado === 'pendiente') {
          showAlert(
            'Solicitud Pendiente',
            'Debe esperar a ser aprobado por el Dueño o Supervisor antes de ingresar.'
            // ❌ NO llamar a logout() acá
          );
        } else if (result.estado === 'rechazado') {
          showAlert(
            'Solicitud Rechazada',
            'Su registro como cliente ha sido rechazado por la administración.'
            // ❌ NO llamar a logout() acá
          );
        }
        return;
      }

      if (result.success) {
        // Registrar notificaciones
        await registerForPushNotifications(result.user.id);

        const targetRoute = ROLE_INITIAL_ROUTES[result.user.rol];
        if (targetRoute) {
          router.replace(targetRoute);
        } else {
          showAlert('Error', 'El usuario no tiene un perfil válido');
        }
      } else {
        const errorMsg = result.error?.toLowerCase().includes('invalid login credentials') 
          ? 'Correo electrónico o contraseña incorrectos.' 
          : result.error;
        showAlert('Error de Autenticación', errorMsg);
      }
    } catch (error) {
      showAlert('Error', 'Ocurrió un error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => ejecutarLogin(email, password);

  const handleGoogleLogin = async () => {
    setLoading(true);
    const res = await iniciarSesionConGoogle();
    setLoading(false);
    console.log("Resultado handleGoogleLogin:", JSON.stringify(res));

    if (res.ok) {
      const userCargado = await refreshSession();
      // Validamos si falta DNI/CUIL
      if (res.necesitaCompletar) {
        // Lo mandamos a completar su perfil, pasándole su ID
        router.replace(`/(auth)/completarGoogle?userId=${res.userId}`);
      } else {
        const estadoFinal = userCargado?.estado || res.estado;
        const rolFinal = userCargado?.rol || res.rol || 'cliente';

        if (estadoFinal === 'pendiente') {
          await supabase.auth.signOut();
          showAlert('Solicitud Pendiente', 'Debe esperar a ser aprobado por el Dueño o Supervisor antes de ingresar.');
          return;
        } else if (estadoFinal === 'rechazado') {
          await supabase.auth.signOut();
          showAlert('Solicitud Rechazada', 'Su registro como cliente ha sido rechazado por la administración.');
          return;
        }

        // Registrar notificaciones push si corresponde
        if (userCargado?.id) {
          await registerForPushNotifications(userCargado.id);
        }

        // Todo listo, vamos al home del rol correspondiente
        const targetRoute = ROLE_INITIAL_ROUTES[rolFinal] || "/(cliente)/cliente_home/";
        console.log(`Redirigiendo usuario (${rolFinal}) a:`, targetRoute);
        router.replace(targetRoute);
      }
    } else if (res.error !== "Inicio de sesión cancelado") {
      showAlert("Error de Inicio", res.error);
    }
  };


  const [clickCountCliente, setClickCountCliente] = useState(0);

  const handleIngresoRapido = (perfil, isTap = false) => {
    if (!perfil) return;
    setEmail(perfil.email);
    setPassword(perfil.password);

    if (isTap && perfil.nombre === 'Cliente') {
      const nextCount = clickCountCliente + 1;
      if (nextCount >= 5) {
        setClickCountCliente(0);
        router.push('/(auth)/test');
      } else {
        setClickCountCliente(nextCount);
      }
    } else if (isTap) {
      setClickCountCliente(0);
    }
  };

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
        <View className="items-center mb-2">
          <View className="w-16 h-16 rounded-2xl bg-primary-800 border border-primary-400/60 items-center justify-center mb-1 shadow-lg">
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

          <TextApp className="text-xs font-extrabold text-bone-300 uppercase tracking-widest text-center">
            RESTOBAR • EXPERIENCIA CERVECERA
          </TextApp>
        </View>

        {/* TARJETA DEL FORMULARIO */}
        <View className="bg-primary-700/90 border border-primary-400/50 rounded-3xl p-5 mb-2 shadow-2xl">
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
                <TextApp className="text-base font-bold text-accent-400">¿Olvidaste tu clave?</TextApp>
              </TouchableOpacity>
            }
            icon={<FontAwesome6 name="lock" size={18} color="#8FD943" />}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
          />

          <CustomButton
            textContent="Ingresar"
            textClassName="font-black uppercase tracking-wider text-[18px]"
            variant="primary"
            size="lg"
            containerClassName="mt-1"
            onPress={handleLogin}
            disabled={loading}
            loading={loading}
          />

          <View className="flex-row items-center mt-4 justify-between">
            <TextApp className="text-base text-bone-300 font-body mr-2">
              ¿No tienes cuenta?
            </TextApp>
            <CustomButton
              textContent="REGISTRARSE"
              variant="secondary"
              size="sm"
              onPress={() => router.push('/(auth)/registroCliente')}
            />
          </View>

          {/* Separador */}
          <View className="flex-row items-center my-5">
            <View className="flex-1 h-[1px] bg-primary-400/50" />
            <TextApp className="mx-4 text-sm font-bold text-primary-300">O INGRESA CON</TextApp>
            <View className="flex-1 h-[1px] bg-primary-400/50" />
          </View>

          {/* Botón de Google */}
          <TouchableOpacity 
              onPress={handleGoogleLogin}
              disabled={loading}
              className="bg-bone-100 rounded-full flex-row items-center justify-center py-3.5 mb-2 shadow-sm border border-bone-300"
          >
              <FontAwesome5 name="google" size={20} color="#DB4437" className="mr-3" />
              <TextApp className="text-background font-extrabold text-base ml-2 uppercase">
                  Google
              </TextApp>
          </TouchableOpacity>
        </View>

        {/* SECCIÓN DE INGRESO RÁPIDO */}
        <View className="flex-row items-center my-3 px-2">
          <View className="flex-1 h-[1px] bg-primary-400/30" />
          <TextApp className="mx-3 text-sm font-bold text-accent-500 uppercase tracking-wider text-center">
            INGRESO RÁPIDO POR PERFIL
          </TextApp>
          <View className="flex-1 h-[1px] bg-primary-400/30" />
        </View>

        <InfiniteCenteredSlider
          perfiles={PERFILES_RAPIDOS}
          getIcono={getPerfilIcon}
          onSelectPerfil={handleIngresoRapido}
        />

        {/* FOOTER */}
        <TextApp className="text-sm text-bone-300/70 text-center font-body font-medium mt-2">
          HalloBeer Mobile App • v3.0.0
        </TextApp>
      </ScrollView>

      <ModalComponent />
    </KeyboardAvoidingView>
  );
}


// Componente de Slider Infinito Centrado para Acceso Rápido en Login
function InfiniteCenteredSlider({ perfiles, getIcono, onSelectPerfil }) {
  const flatListRef = useRef(null);
  const CARD_WIDTH = 120;
  const CARD_HEIGHT = 95;
  const CARD_GAP = 12;
  const ITEM_SIZE = CARD_WIDTH + CARD_GAP;
  const windowWidth = Dimensions.get('window').width;
  const sidePadding = (windowWidth - CARD_WIDTH) / 2;

  const dataLoop = [...perfiles, ...perfiles, ...perfiles];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (perfiles && perfiles.length > 0) {
      onSelectPerfil(perfiles[0], false);
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: perfiles.length * ITEM_SIZE,
          animated: false,
        });
      }, 50);
    }
  }, []);

  const handleScroll = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / ITEM_SIZE);
    const realIdx = Math.abs(index % perfiles.length);

    if (realIdx !== activeIndex && perfiles[realIdx]) {
      setActiveIndex(realIdx);
      onSelectPerfil(perfiles[realIdx], false);
    }

    const totalItems = dataLoop.length;
    if (index <= 1) {
      flatListRef.current?.scrollToOffset({
        offset: (index + perfiles.length) * ITEM_SIZE,
        animated: false,
      });
    } else if (index >= totalItems - 2) {
      flatListRef.current?.scrollToOffset({
        offset: (index - perfiles.length) * ITEM_SIZE,
        animated: false,
      });
    }
  };

  const handlePressCard = (item, index) => {
    flatListRef.current?.scrollToOffset({
      offset: index * ITEM_SIZE,
      animated: true,
    });
    onSelectPerfil(item, true);
  };

  return (
    <View className="-mx-6 py-3 mb-2 overflow-visible">
      <FlatList
        ref={flatListRef}
        data={dataLoop}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_SIZE}
        decelerationRate="fast"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        initialScrollIndex={perfiles.length}
        getItemLayout={(_, index) => ({
          length: ITEM_SIZE,
          offset: ITEM_SIZE * index,
          index,
        })}
        style={{ overflow: 'visible' }}
        contentContainerStyle={{
          paddingHorizontal: sidePadding,
          paddingVertical: 12,
          alignItems: 'center',
        }}
        keyExtractor={(_, idx) => idx.toString()}
        renderItem={({ item, index }) => {
          const realIndex = index % perfiles.length;
          const isActive = realIndex === activeIndex;
          const theme = getRoleTheme(item.nombre);

          return (
            <TouchableOpacity
              onPress={() => handlePressCard(item, index)}
              activeOpacity={1}
              style={[{ height: CARD_HEIGHT, width: CARD_WIDTH, marginRight: CARD_GAP }, isActive ? theme.activeStyle : theme.inactiveStyle]}
              className={`rounded-2xl py-3 px-2 items-center justify-center gap-1.5 ${isActive ? theme.active : theme.inactive
                }`}
            >

              <View className={`w-9 h-9 rounded-full items-center justify-center ${isActive ? theme.badge : 'bg-primary-700/40'}`}>
                {getIcono(item.nombre)}
              </View>
              <TextApp className={`text-base uppercase text-center ${isActive ? `${theme.text} font-black tracking-wider` : 'text-bone-200 font-bold'}`}>
                {item.nombre}
              </TextApp>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}