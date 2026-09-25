import { View, TouchableOpacity } from 'react-native';
import { ScreenWrapper, TextApp, HeaderBar, SectionHeader } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';

export default function CobrosCuentasHomeScreen() {
  const router = useRouter();

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* CABECERA RESTOBAR */}
      <HeaderBar subtitle="GESTIÓN DE PAGOS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Cobros y Cuentas"
        subtitle="Módulo de atención para cobranza de mesas y estados de cuenta"
      />

      <View className="flex-1 justify-center gap-y-4 pb-12">
        {/* TARJETA COBROS */}
        <TouchableOpacity
          onPress={() => router.push('/(mozo)/cobros_cuentas/cobros')}
          activeOpacity={0.8}
          className="bg-primary-900/90 border-2 border-secondary-500/40 rounded-2xl p-5 flex-row items-center shadow-xl"
        >
          <View className="w-14 h-14 rounded-2xl bg-secondary-500/20 border border-secondary-400/40 items-center justify-center mr-4 shrink-0">
            <FontAwesome6 name="money-bill-wave" size={26} color="#2b9e82" />
          </View>
          <View className="flex-1 pr-2">
            <TextApp className="text-xl font-black text-bone-100 mb-1">
              Cobros y Mesas
            </TextApp>
            <TextApp className="text-sm text-bone-200 leading-snug">
              Confirmá cobros de cuenta solicitados por clientes y liberá mesas.
            </TextApp>
          </View>
          <FontAwesome6 name="chevron-right" size={18} color="#2b9e82" />
        </TouchableOpacity>

        {/* TARJETA CUENTAS */}
        <TouchableOpacity
          onPress={() => router.push('/(mozo)/cobros_cuentas/cuentas')}
          activeOpacity={0.8}
          className="bg-primary-900/90 border-2 border-accent-500/30 rounded-2xl p-5 flex-row items-center shadow-xl"
        >
          <View className="w-14 h-14 rounded-2xl bg-accent-500/20 border border-accent-400/40 items-center justify-center mr-4 shrink-0">
            <FontAwesome6 name="file-invoice-dollar" size={26} color="#8FD943" />
          </View>
          <View className="flex-1 pr-2">
            <TextApp className="text-xl font-black text-bone-100 mb-1">
              Estado de Cuentas
            </TextApp>
            <TextApp className="text-sm text-bone-200 leading-snug">
              Consultá el historial de cuentas y consumos acumulados por mesa.
            </TextApp>
          </View>
          <FontAwesome6 name="chevron-right" size={18} color="#8FD943" />
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}