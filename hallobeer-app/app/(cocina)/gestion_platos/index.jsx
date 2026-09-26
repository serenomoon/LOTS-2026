import { useRouter } from 'expo-router';
import { ListaProductosLayout } from '@/components';

export default function CocinaGestionPlatosScreen() {
  const router = useRouter();

  return (
    <ListaProductosLayout
      tipo="plato"
      showBackButton={false}
      onAddPress={() => router.push('/(cocina)/gestion_platos/alta')}
    />
  );
}