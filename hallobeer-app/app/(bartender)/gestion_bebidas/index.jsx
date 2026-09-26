import { useRouter } from 'expo-router';
import { ListaProductosLayout } from '@/components';

export default function GestionBebidasScreen() {
  const router = useRouter();

  return (
    <ListaProductosLayout
      tipo="bebida"
      showBackButton={false}
      onAddPress={() => router.push('/(bartender)/gestion_bebidas/alta')}
    />
  );
}