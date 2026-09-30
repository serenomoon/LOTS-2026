// hooks/useAuth.js
import { useState, useEffect, createContext, useContext } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import {
  registrarNotificacionesPushAsync,
  desregistrarTokenPushAsync,
  obtenerOCrearPerfilDB,
} from "@/services";

import { createAudioPlayer } from 'expo-audio';

import { ROLES_CONFIG } from "@/constants";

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
      const userData = await obtenerOCrearPerfilDB(supabaseUser);
      if (!userData) {
        setUser(null);
        await AsyncStorage.removeItem('user');
        return null;
      }

      // Registrar Notificación Push en Supabase si el perfil está activo/aprobado
      if (userData.estado === 'activo' || userData.estado === 'aprobado') {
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
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) throw error;

      if (data?.user) {
        const userData = await loadUserData(data.user);

        // ✅ Verificar estado antes de devolver success
        if (userData && userData.rol === 'cliente' && userData.estado !== 'aprobado') {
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
      // Limpiar Notificación Push en Supabase al cerrar sesión
      const storedToken = await AsyncStorage.getItem('push_token');
      if (storedToken) {
        await desregistrarTokenPushAsync(storedToken, user?.id);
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

  const finishRegistration = async () => {
  console.log('🔓 finishRegistration: limpiando flag...');
  await AsyncStorage.removeItem("client_registration_in_progress");

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      console.warn('⚠️ finishRegistration: no hay sesión activa');
      setLoading(false);
      return null;
    }

    console.log('🔓 finishRegistration: cargando perfil...');
    const userData = await loadUserData(session.user);
    setLoading(false);
    return userData;
  } catch (e) {
    console.error('❌ Error en finishRegistration:', e);
    setLoading(false);
    return null;
  }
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
    finishRegistration,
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