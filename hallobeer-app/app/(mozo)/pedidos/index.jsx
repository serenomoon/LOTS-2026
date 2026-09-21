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

  const MOCK_PEDIDOS = [
    {
      id: 'mock-p1',
      mesa_numero: 2,
      cliente_nombre: 'María Luz',
      cliente_foto: 'https://i.pravatar.cc/150?img=47',
      total: 18500,
      time_ago: '5 min',
      estado: 'pendiente',
      estado_badge: '🟡 Esperando confirmación',
      items_resumen: '1x Pizza Calabresa, 2x Cerveza Roja 500ml',
      details: [
        { nombre: 'Pizza Calabresa grande artesanal', cantidad: 1 },
        { nombre: 'Cerveza Roja 500ml', cantidad: 2 },
      ],
    },
  ];

  const listaAMostrar = pedidosFiltrados.length > 0 ? pedidosFiltrados : MOCK_PEDIDOS;

  return (
    <ScreenWrapper className="flex-1  px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="GESTIÓN DE PEDIDOS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Pedidos de Salón"
        count={listaAMostrar.length}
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
      ) : (
        <FlatList
          data={listaAMostrar}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <ActionCard
              imageUri={item.cliente_foto}
              title={item.cliente_nombre}
              tableNumber={item.mesa_numero}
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
          )}
        />
      )}

      {modalElement}
    </ScreenWrapper>
  );
}