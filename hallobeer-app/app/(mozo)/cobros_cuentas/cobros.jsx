import { View, FlatList, ActivityIndicator } from 'react-native';
import { ScreenWrapper, TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar, EmptyState } from '@/components';
import { useCobrosMozo } from '@/hooks';

export default function CobrosScreen() {
  const {
    cobrosFiltrados,
    totalCobros,
    loading,
    busqueda,
    setBusqueda,
    procesandoId,
    handleConfirmarCobro,
    handleRechazarCobro,
    modalElement,
  } = useCobrosMozo();

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="MÓDULO DE COBROS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Cobros y Liberación de Mesas"
        count={cobrosFiltrados.length}
        subtitle="Confirmá pagos de cuenta y liberá mesas para nuevos clientes"
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por número de mesa (ej: 4) o cliente..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE COBROS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2b9e82" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando mesas pendientes de cobro...</TextApp>
        </View>
      ) : cobrosFiltrados.length === 0 ? (
        <View className="flex-1 justify-center items-center pb-8">
          <EmptyState
            icon="receipt"
            title="No hay cobros pendientes"
            message="Las mesas ocupadas con solicitud de cuenta o consumos pendientes aparecerán en esta lista."
          />
        </View>
      ) : (
        <FlatList
          data={cobrosFiltrados}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const isProcessing = procesandoId === item.id;
            const tienePropina = item.propinaPorcentaje > 0;
            const isConfirmable = item.isConfirmable;

            return (
              <ActionCard
                imageUri={item.cliente_foto}
                title={item.cliente_nombre}
                tableNumber={` Mesa N° ${item.mesaNumero}`}
                subtitle={`Total Final: $${item.total.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
                detailText={
                  tienePropina
                    ? `🪙 Propina ${item.propinaPorcentaje}% ($${item.propinaMonto.toLocaleString('es-AR', { minimumFractionDigits: 1 })}) • 📦 ${item.items_resumen}`
                    : `📦 ${item.items_resumen}`
                }
                details={item.details}
                statusBadgeText={item.estado_badge}
                detailButtonText="Ver Desglose"
                acceptText={
                  isProcessing
                    ? 'Procesando...'
                    : isConfirmable
                    ? 'Confirmar Cobro'
                    : 'Esperando Pago del Cliente'
                }
                acceptDisabled={!isConfirmable || isProcessing}
                acceptVariant={isConfirmable ? 'primary' : 'outline'}
                rejectText={isConfirmable ? 'Rechazar' : null}
                onAccept={isConfirmable ? () => handleConfirmarCobro(item) : null}
                onReject={isConfirmable ? () => handleRechazarCobro(item) : null}
              />
            );
          }}
        />
      )}

      {modalElement}
    </ScreenWrapper>
  );
}