import { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useAuth } from '@/hooks/auth';
import { useRouter } from 'expo-router';

export function ProtectedRoute({ 
  children, 
  allowedRoles = [], 
  redirectTo = '/',
  loadingComponent = null 
}) {
  const { user, loading, authAction, hasRole } = useAuth(); // ✅ Traer authAction
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user || (user.rol === 'cliente' && user.estado !== 'aprobado')) {
        router.replace('/(auth)/login');
        return;
      }

      if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
        router.replace(redirectTo);
        return;
      }
    }
  }, [user, loading, allowedRoles]);

  if (loading) {
    if (loadingComponent) return loadingComponent;

    // ✅ Mensaje dinámico según la acción
    let mensaje = 'Verificando acceso...';
    if (authAction === 'logging_in') mensaje = 'Iniciando sesión...';
    if (authAction === 'logging_out') mensaje = 'Cerrando sesión...';

    return (
      <View className="flex-1 bg-[#38055b] justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
        <Text className="text-white mt-4">{mensaje}</Text>
      </View>
    );
  }

  if (!user || (user?.rol === 'cliente' && user?.estado !== 'aprobado')) {
    console.log('🛡️ ProtectedRoute: Usuario no autorizado o cliente no aprobado. Renders fallback.');
    return (
      <View className="flex-1 bg-[#38055b] justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
      </View>
    );
  }
  if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    console.log('🛡️ ProtectedRoute: No tiene rol permitido. Allowed:', allowedRoles, 'User rol:', user?.rol);
    return null;
  }

  return children;
}