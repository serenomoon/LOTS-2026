import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { usePedidosCocina } from '@/hooks';

export default function PedidosCocinaScreen() {
  const {
    comidasFiltradas,
    totalComidas,
    loading,
    busqueda,
    setBusqueda,
    handleTomarPedido,
    handleMarcarListo,
    handleRechazarPedido,
    modalElement,
  } = usePedidosCocina();

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="PANEL DE COCINA" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Comidas en Marcha"
        count={totalComidas}
        subtitle="Preparación de comanda y aviso a salón"
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por mesa (ej: 4), cliente o plato..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE COMANDAS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando comanda de cocina...</TextApp>
        </View>
      ) : comidasFiltradas.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-3xl mb-2">👨‍🍳</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            {busqueda ? 'No se encontraron coincidencias' : '¡Cocina al día!'}
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            {busqueda ? 'Probá buscando con otro número de mesa' : 'No hay platos pendientes en la comanda'}
          </TextApp>
        </View>
      ) : (
        <FlatList
          data={comidasFiltradas}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const esConfirmado = item.estado === 'confirmado';
            return (
              <ActionCard
                imageUri={item.foto_url}
                title={`Mesa #${item.mesa_numero} — ${item.cliente}`}
                subtitle={`👨‍🍳 ${item.tiempo_transcurrido}`}
                detailText={`🍳 ${item.platos_resumen}`}
                details={item.detalle || []}
                timeAgo={item.tiempo_transcurrido}
                statusBadgeText={esConfirmado ? "🟡 Pendiente de aceptación" : "👨‍🍳 En preparación"}
                detailButtonText="Ver detalles"
                onAccept={() => esConfirmado ? handleTomarPedido(item) : handleMarcarListo(item)}
                onReject={esConfirmado ? () => handleRechazarPedido(item) : null}
              />
            )
          }}
        />
      )}

      {modalElement}
    </SafeAreaView>
  );
}