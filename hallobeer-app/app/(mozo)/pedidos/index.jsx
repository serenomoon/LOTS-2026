import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper, TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { usePedidosMozo } from '@/hooks';

export default function PedidosScreen() {
  const {
    pedidosFiltrados,
    totalPedidos,
    loading,
    busqueda,
    setBusqueda,
    handleConfirmarPedido,
    handleRechazarPedido,
    handleServirPedido,
    modalElement,
  } = usePedidosMozo();

  return (
    <ScreenWrapper className="flex-1  px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="GESTIÓN DE PEDIDOS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Pedidos de Salón"
        count={totalPedidos}
        subtitle="Confirmá comandas y entregá pedidos en mesa"
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por mesa (ej: 4), cliente o producto..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE PEDIDOS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando pedidos de salón...</TextApp>
        </View>
      ) : pedidosFiltrados.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-3xl mb-2">🍽️</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            {busqueda ? 'No se encontraron coincidencias' : '¡Sin pedidos pendientes!'}
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            {busqueda ? 'Probá buscando con otro número de mesa' : 'Todas las comandas fueron entregadas'}
          </TextApp>
        </View>
      ) : (
        <FlatList
          data={pedidosFiltrados}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <ActionCard
              imageUri={item.cliente_foto}
              title={`Mesa #${item.mesa_numero} — ${item.cliente_nombre}`}
              subtitle={`Total: $${item.total.toLocaleString()} • ${item.time_ago}`}
              detailText={`📦 ${item.items_resumen}`}
              timeAgo={item.time_ago}
              statusBadgeText={item.estado_badge}
              detailButtonText="Ver Comanda ›"
              onAccept={item.estado === 'pendiente' ? () => handleConfirmarPedido(item) : null}

              onReject={
              item.estado === 'pendiente'
                ? () => handleRechazarPedido(item)
                : item.estado === 'listo'
                ? () => handleServirPedido(item)
                : null
                }
              rejectText={item.estado === 'listo' ? 'Entregar' : undefined}
              rejectVariant="secondary"
            />
          )}
        />
      )}

      {modalElement}
    </ScreenWrapper>
  );
}