import { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useRouter } from 'expo-router';

export function ProtectedRoute({ 
  children, 
  allowedRoles = [], 
  redirectTo = '/',
  loadingComponent = null 
}) {
  const { user, loading, hasRole } = useAuth();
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
    return loadingComponent || (
      <View className="flex-1 bg-[#38055b] justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
        <Text className="text-white mt-4">Verificando acceso...</Text>
      </View>
    );
  }

  if (user?.rol === 'cliente' && user?.estado !== 'aprobado') return null;
  if (!user) return null;
  if (allowedRoles.length > 0 && !hasRole(allowedRoles)) return null;

  return children;
}