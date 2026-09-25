import { View } from 'react-native';
import { ScreenWrapper, HeaderBar, SectionHeader, EmptyState } from '@/components';
import { useAuth } from '@/hooks';

export default function CuentasScreen() {
  const { user } = useAuth();

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="ESTADO DE CUENTAS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Historial de Cuentas"
        subtitle={`Panel de consulta para ${user?.nombre || 'Mozo'}`}
      />

      <View className="flex-1 justify-center items-center pb-8">
        <EmptyState
          icon="receipt"
          title="Sin cuentas registradas"
          message="Acá podrás visualizar el desglose detallado de consumo e historial de cuentas de mesas."
        />
      </View>
    </ScreenWrapper>
  );
}