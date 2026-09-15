import { useRouter } from 'expo-router';
import { useAuth, useGestionMesas } from '@/hooks';
import { MesasScreenLayout } from '@/components';

export default function MesasAdminScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const gestion = useGestionMesas();

    return (
        <MesasScreenLayout
            rol="admin"
            userRol={user?.rol}
            gestion={gestion}
            onCrearMesa={() => router.push('/(admin)/mesas/crear')}
            onBack={() => router.back()}
        />
    );
}