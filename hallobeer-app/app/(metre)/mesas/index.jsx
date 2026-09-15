import { useRouter } from 'expo-router';
import { useAuth, useGestionMesas } from '@/hooks';
import { MesasScreenLayout } from '@/components';

export default function MesasMetreScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const gestion = useGestionMesas();

    const handleIrAListaEspera = () => {
        gestion.setModalVisible(false);
        router.push('/(metre)/lista_espera');
    };

    return (
        <MesasScreenLayout
            rol="metre"
            userRol={user?.rol}
            gestion={gestion}
            onAsignarCliente={handleIrAListaEspera}
            onVerListaEspera={handleIrAListaEspera}
            onBack={() => router.back()}
        />
    );
}