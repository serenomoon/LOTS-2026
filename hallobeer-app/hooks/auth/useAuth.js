// hooks/useAuth.js
import { useState, useEffect, createContext, useContext } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import {
  registrarNotificacionesPushAsync,
  desregistrarTokenPushAsync,
  subscribeToRealtimeNotifications
} from "@/services";

import * as Haptics from 'expo-haptics';
import { createAudioPlayer } from 'expo-audio';

const ROLES_CONFIG = {
  dueno: {
    label: "Admin",
    permisos: ['todos']
  },
  supervisor: {
    label: "Supervisor",
    permisos: ['ver_empleados', 'crear_empleados']
  },
  cocinero: {
    label: "Cocinero",
    permisos: ['ver_platos', 'crear_platos']
  },
  mozo: {
    label: "Mozo",
    permisos: ['tomar_pedidos', 'ver_mesas']
  },
  metre: {
    label: "Metre",
    permisos: ['ver_mesas', 'gestionar_mesas']
  },
  cliente: {
    label: "Cliente",
    permisos: ['ver_menu', 'hacer_pedidos']
  }
};

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authAction, setAuthAction] = useState('checking');
  const router = useRouter();

  useEffect(() => {
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          // Evitar race condition: si se está registrando un cliente, no intentar cargar/crear perfil aquí
          const isRegistering = await AsyncStorage.getItem("client_registration_in_progress");
          if (isRegistering === "true") {
            console.log("Registro en progreso, omitiendo loadUserData en AuthContext");
            return;
          }
          await loadUserData(session.user);
        } else {
          setUser(null);
          await AsyncStorage.removeItem('user');
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Escuchar notificaciones en tiempo real cuando el usuario está activo
  useEffect(() => {
    if (!user) return;

    //Guardar la funcion que cierra el canal de websockets
    const unsubscribeRealtime = subscribeToRealtimeNotifications(user, async ({ title, message, type }) => {

      // 1. Vibración física con Haptics
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (hapticErr) {
        console.log('Haptics no disponible en este dispositivo');
      }
    });

    return () => {
      if (unsubscribeRealtime) unsubscribeRealtime();
    };
  }, [user]);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await loadUserData(session.user);
      } else {
        const userData = await AsyncStorage.getItem('user');
        if (userData) {
          setUser(JSON.parse(userData));
        }
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async (supabaseUser) => {
    try {

      // Obtener el perfil desde la tabla perfiles (con reintento para JWT future bug)
      let response = await supabase
        .from('perfiles')
        .select('nombre, apellido, dni, cuil, foto_url, rol, estado')
        .eq('id', supabaseUser.id)
        .maybeSingle();

      if (response.error && response.error.code === 'PGRST303') {
        // Supabase Auth and PostgREST clock skew: wait 1.5s and retry
        console.warn('JWT issued at future bug detectado. Reintentando en 1.5s...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        response = await supabase
          .from('perfiles')
          .select('nombre, apellido, dni, cuil, foto_url, rol, estado')
          .eq('id', supabaseUser.id)
          .maybeSingle();
      }

      const { data: perfil, error } = response;

      if (error || !perfil) {
        if (error && error.code !== 'PGRST116') {
           console.error('Error obteniendo perfil:', error);
        }

        // Si no tiene perfil, crear uno por defecto
        const metadata = supabaseUser.user_metadata || {};
        const email = supabaseUser.email || '';
        const fullName = metadata.full_name || metadata.name || '';
        
        let rol = 'cliente';
        let nombre = 'Usuario';
        let apellido = '';
        let foto_url = metadata.avatar_url || metadata.picture || '';
        let estado = 'pendiente'; // 👈 Por defecto los clientes nacen pendientes

        if (fullName) {
          const nameParts = fullName.trim().split(' ');
          nombre = nameParts[0];
          apellido = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
        } else {
          nombre = email.split('@')[0] || 'Usuario';
        }

        // Asignar rol según el email
        if (email.includes('dueno') || email.includes('dueño')) {
          rol = 'admin';
          nombre = 'Admin';
          apellido = 'Principal';
          estado = 'aprobado';
        } else if (email.includes('supervisor')) {
          rol = 'admin';
          nombre = 'Supervisor';
          apellido = 'General';
          estado = 'aprobado';
        } else if (email.includes('cocinero')) {
          rol = 'cocinero';
          nombre = 'Cocinero';
          apellido = 'Jefe';
        } else if (email.includes('bartender')) {
          rol = 'bartender';
          nombre = 'Bartender';
          apellido = 'Principal';
        } else if (email.includes('mozo')) {
          rol = 'mozo';
          nombre = 'Mozo';
          apellido = 'Principal';
        } else if (email.includes('metre')) {
          rol = 'metre';
          nombre = 'Metre';
          apellido = 'Principal';
        }

        // Generar un DNI temporal único para evitar conflictos con la base de datos
        const tempDni = 'TMP-' + Date.now().toString().slice(-5);

        // Si es un usuario de Google, authService.js ya se encarga de crearlo. 
        // No hacemos el insert acá para evitar colisiones (duplicate key 23505).
        if (supabaseUser.app_metadata?.provider === 'google') {
          // Solo devolvemos un perfil temporal en memoria, el verdadero se insertará/actualizará desde authService
          const userData = {
            id: supabaseUser.id,
            email: supabaseUser.email,
            nombre: nombre,
            apellido: apellido,
            dni: null,
            cuil: null,
            foto_url: foto_url,
            rol: rol,
            estado: estado,
            push_token: supabaseUser.push_token || ''
          };
          setUser(userData);
          return userData;
        }

        // Crear el perfil con estado correspondiente
        const { data: nuevoPerfil, error: createError } = await supabase
          .from('perfiles')
          .insert({
            id: supabaseUser.id,
            nombre: nombre,
            apellido: apellido,
            dni: tempDni,
            foto_url: foto_url,
            rol: rol,
            estado: estado,
            email: email
          })
          .select()
          .single();

        if (createError) {
          if (createError.code === '23505') {
            // El perfil ya fue insertado (probablemente por authService al mismo tiempo). Lo volvemos a buscar.
            const { data: perfilRecuperado } = await supabase
              .from('perfiles')
              .select('nombre, apellido, dni, cuil, foto_url, rol, estado')
              .eq('id', supabaseUser.id)
              .single();
              
            if (perfilRecuperado) {
              const userData = {
                id: supabaseUser.id,
                email: supabaseUser.email,
                nombre: perfilRecuperado.nombre || 'Usuario',
                apellido: perfilRecuperado.apellido || '',
                dni: perfilRecuperado.dni || '',
                cuil: perfilRecuperado.cuil || '',
                foto_url: perfilRecuperado.foto_url || '',
                rol: perfilRecuperado.rol || 'cliente',
                estado: perfilRecuperado.estado || 'pendiente',
                push_token: supabaseUser.push_token || ''
              };
              setUser(userData);
              await AsyncStorage.setItem('user', JSON.stringify(userData));
              return userData;
            }
          } else if (createError.code === '23503') {
            console.warn('Sesión huérfana detectada (usuario no existe en auth.users). Limpiando sesión...');
            await supabase.auth.signOut();
            await AsyncStorage.removeItem('user');
            setUser(null);
            return null;
          } else {
             console.error('Error creando perfil:', createError);
          }
          // Fallback: usar datos del email
          const userData = {
            id: supabaseUser.id,
            email: supabaseUser.email,
            nombre: nombre,
            apellido: apellido,
            dni: '00000000',
            cuil: null,
            foto_url: '',
            rol: rol,
            estado: 'activo'
          };
          setUser(userData);
          await AsyncStorage.setItem('user', JSON.stringify(userData));
          return userData;
        }

        const userData = {
          id: supabaseUser.id,
          email: supabaseUser.email,
          nombre: nuevoPerfil.nombre,
          apellido: nuevoPerfil.apellido,
          dni: nuevoPerfil.dni,
          cuil: nuevoPerfil.cuil,
          foto_url: nuevoPerfil.foto_url,
          rol: nuevoPerfil.rol,
          estado: nuevoPerfil.estado
        };
        setUser(userData);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        return userData;
      }

      const userData = {
        id: supabaseUser.id,
        email: supabaseUser.email,
        nombre: perfil.nombre || supabaseUser.email?.split('@')[0] || 'Usuario',
        apellido: perfil.apellido || '',
        dni: perfil.dni || '00000000',
        cuil: perfil.cuil || null,
        foto_url: perfil.foto_url || '',
        rol: perfil.rol || 'cliente',
        estado: perfil.estado || 'activo'
      };

      //Registrar Notificación Push en Supabase
      if (userData.estado === 'activo') {
        const pushToken = await registrarNotificacionesPushAsync(supabaseUser.id);

        if (pushToken) {
          await AsyncStorage.setItem('push_token', pushToken);
        }
      }

      setUser(userData);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      return userData;

    } catch (error) {
      console.error('Error loading user data:', error);
      return null;
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setAuthAction('logging_in');
    try {
      // 1. Verificar primero si el usuario existe y su estado
      const { data: perfilCheck } = await supabase
        .from('perfiles')
        .select('estado, rol')
        .eq('email', email.trim())  // ⚠️ Esto solo funciona si tenés email en perfiles
        .maybeSingle();
      // ...

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) throw error;

      if (data?.user) {
        const userData = await loadUserData(data.user);

        // ✅ Verificar estado antes de devolver success
        if (userData.rol === 'cliente' && userData.estado !== 'aprobado') {
          // ❌ NO loguear, cerrar sesión silenciosamente
          await supabase.auth.signOut();
          await AsyncStorage.removeItem('user');
          setUser(null);

          return {
            success: false,
            error: userData.estado === 'pendiente'
              ? 'Solicitud Pendiente'
              : 'Solicitud Rechazada',
            estado: userData.estado,
          };
        }

        return { success: true, user: userData };
      }

      return { success: false, error: 'No se pudo obtener el usuario' };
    } catch (error) {
      console.error('Error en login:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
      setAuthAction('checking');
    }
  };

  const logout = async () => {
    setLoading(true);
    setAuthAction('logging_out');
    try {
      // 1. Desregistrar el token Push de forma inmediata
      try {
        const storedToken = await AsyncStorage.getItem('push_token');
        await desregistrarTokenPushAsync(storedToken, user?.id);
        await AsyncStorage.removeItem('push_token');
      } catch (tokenErr) {
        console.warn('⚠️ Error al desregistrar token en logout:', tokenErr.message);
      }

      // 2. Reproducción opcional de audio de logout (con catch por si no hay soporte)
      try {
        const logoutPlayer = createAudioPlayer(require('../../assets/sounds/logout.mp3'));
        await new Promise((resolve) => {
          logoutPlayer.play();
          const timeout = setTimeout(() => resolve(), 1500);
          logoutPlayer.addListener('playbackStatusUpdate', (status) => {
            if (status.didJustFinish) {
              clearTimeout(timeout);
              resolve();
            }
          });
        });
        logoutPlayer.release();
      } catch (audioErr) {
        // Ignorar si falla el audio en web o dev
      }

      // 3. Finalizar sesión en Supabase y limpiar storage local
      await supabase.auth.signOut();
      setUser(null);
      await AsyncStorage.removeItem('user');
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      setLoading(false);
      setAuthAction('checking');
    }
  };

  const hasRole = (roles) => {
    if (!user) return false;
    if (!Array.isArray(roles)) roles = [roles];
    const uRol = user.rol;
    return roles.some(r => r === uRol || (r === 'admin' && uRol === 'dueno') || (r === 'dueno' && uRol === 'admin'));
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    const config = ROLES_CONFIG[user.rol];
    if (!config) return false;
    return config.permisos.includes(permission) || config.permisos.includes('todos');
  };

  const getUserRoleLabel = () => {
    if (!user) return '';
    return ROLES_CONFIG[user.rol]?.label || user.rol;
  };

  const isAuthenticated = () => {
    return user !== null;
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      authAction,
      login,
      logout,
      hasRole,
      hasPermission,
      getUserRoleLabel,
      isAuthenticated,
      refreshSession: checkSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
}