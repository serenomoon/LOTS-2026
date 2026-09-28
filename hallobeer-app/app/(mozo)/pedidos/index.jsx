import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper, TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar, EmptyState } from '@/components';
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

  const formatearFecha = (isoString) => {
    if (!isoString) return '';
    const fecha = new Date(isoString);
    const dia = fecha.getDate().toString().padStart(2, '0');
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
    return `${dia}/${mes}`;
  };

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="GESTIÓN DE PEDIDOS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Pedidos de Salón"
        count={pedidosFiltrados.length}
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
        <View className="flex-1 justify-center items-center pb-8">
          <EmptyState
            icon="receipt"
            title="No hay pedidos registrados"
            message="Los pedidos asignados a las mesas del salón aparecerán en esta pantalla."
          />
        </View>
      ) : (
        <FlatList
          data={pedidosFiltrados}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            console.log(item);
            return (
              <ActionCard
                imageUri={item.cliente_foto}
                title={item.cliente_nombre}
                tableNumber={item.mesa_numero}
                dateText={formatearFecha(item.created_at)}
                subtitle={`Total: $${item.total.toLocaleString()}`}
                detailText={`📦 ${item.items_resumen}`}
                details={item.details || item.detalle || []}
                timeAgo={item.time_ago}
                statusBadgeText={item.estado_badge}
                detailButtonText="Ver Comanda"
                acceptText={
                  item.estado === 'pendiente'
                    ? 'Confirmar'
                    : item.estado === 'listo'
                      ? 'Entregar en Mesa'
                      : null
                }
                rejectText={item.estado === 'pendiente' ? 'Rechazar' : null}
                onAccept={
                  item.estado === 'pendiente'
                    ? () => handleConfirmarPedido(item)
                    : item.estado === 'listo'
                      ? () => handleServirPedido(item)
                      : null
                }
                onReject={item.estado === 'pendiente' ? () => handleRechazarPedido(item) : null}
              />
            );
          }}
        />
      )}

      {modalElement}
    </ScreenWrapper>
  );
}