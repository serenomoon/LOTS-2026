import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks';
import { ROLE_HOME_ROUTES } from '@/constants';

export default function Index() {
  const { user } = useAuth();
  
  if (!user) {
    return <Redirect href="/(auth)/splash" />;
  }
  
  const targetHome = ROLE_HOME_ROUTES[user.rol] || '/(auth)/login';
  return <Redirect href={targetHome} />;
}