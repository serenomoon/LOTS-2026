import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { usePedidosBar } from '@/hooks';

export default function BebidasPendientesScreen() {
  const {
    bebidasFiltradas,
    totalBebidas,
    loading,
    busqueda,
    setBusqueda,
    handleTomarPedido,
    handleMarcarListo,
    handleRechazarPedido,
    modalElement,
  } = usePedidosBar();

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="BARRA DE BEBIDAS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Bebidas en Barra"
        count={totalBebidas}
        subtitle="Marcha de tragos, cervezas y aviso a salón"
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por mesa (ej: 4), cliente o bebida..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE COMANDAS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando comanda de barra...</TextApp>
        </View>
      ) : bebidasFiltradas.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-3xl mb-2">🍹</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            {busqueda ? 'No se encontraron coincidencias' : '¡Barra al día!'}
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            {busqueda ? 'Probá buscando con otro número de mesa' : 'No hay bebidas pendientes en la barra'}
          </TextApp>
        </View>
      ) : (
        <FlatList
          data={bebidasFiltradas}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const esConfirmado = item.estado === 'confirmado';
            return (
              <ActionCard
                imageUri={item.foto_url}
                title={`Mesa #${item.mesa_numero} — ${item.cliente}`}
                subtitle={`🍹 ${item.tiempo_transcurrido}`}
                detailText={`🍺 ${item.bebidas_resumen}`}
                details={item.detalle || []}
                timeAgo={item.tiempo_transcurrido}
                statusBadgeText={esConfirmado ? "🟡 Pendiente de aceptación" : "🍹 En preparación en barra"}
                detailButtonText="Ver detalles"
                onAccept={() => esConfirmado ? handleTomarPedido(item) : handleMarcarListo(item)}
                onReject={esConfirmado ? () => handleRechazarPedido(item) : null}
              />
            );
          }}
        />
      )}

      {modalElement}
    </SafeAreaView>
  );
}