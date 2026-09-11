import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks';

export default function Index() {
  const { user } = useAuth();
  
  if (!user) {
    return <Redirect href="/(auth)/splash" />;
  }
  
  console.log(user);
  switch (user.rol) {
    case 'admin':
      return <Redirect href="/(admin)" />;

    case 'supervisor':
      return <Redirect href="/(supervisor)" />;

    case 'cocinero':
      return <Redirect href="/(cocina)" />;

    case 'mozo':
      return <Redirect href="/(mozo)" />;

    case 'bartender':
      return <Redirect href="/(bartender)" />;

    case 'cliente':
    case 'cliente_anonimo':
      return <Redirect href="/(cliente)" />;

    default:
      return <Redirect href="/(auth)/login" />;
  }
}