import { View, FlatList, ActivityIndicator, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar } from '@/components';
import { usePedidosMozo } from '@/hooks';
import { Ionicons } from '@expo/vector-icons';

export default function PedidosScreen() {
  const {
    pedidosFiltrados,
    totalPedidos,
    loading,
    busqueda,
    setBusqueda,
    handleConfirmarPedido,
    handleServirPedido,
    modalElement,
  } = usePedidosMozo();

  return (
    <SafeAreaView className="flex-1 bg-background px-4 pt-2" edges={['top', 'left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="GESTIÓN DE PEDIDOS" />

      {/* TITULO DE SECCIÓN Y CONTADOR */}
      <View className="flex-row items-center justify-between mb-3">
        <View>
          <View className="flex-row items-center gap-x-2">
            <Text className="text-xl font-bold text-bone-100">Pedidos de Salón</Text>
            <View className="bg-accent-500 px-2 py-0.5 rounded-full">
              <Text className="text-xs font-bold text-primary-900">{totalPedidos}</Text>
            </View>
          </View>
          <Text className="text-xs text-primary-300">Confirmá comandas y entregá pedidos en mesa</Text>
        </View>
      </View>

      {/* BUSCADOR POR MESA O CLIENTE */}
      <View className="bg-primary-800/80 border border-primary-500/40 rounded-xl px-3 py-2 flex-row items-center mb-3">
        <Ionicons name="search-outline" size={18} color="#9ca3af" style={{ marginRight: 8 }} />
        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mesa (ej: 4), cliente o producto..."
          placeholderTextColor="#9ca3af"
          className="flex-1 text-sm text-bone-100 font-body p-0"
        />
        {busqueda.length > 0 && (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-circle" size={18} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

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
              onReject={item.estado === 'listo' ? () => handleServirPedido(item) : null}
            />
          )}
        />
      )}

      {modalElement}
    </SafeAreaView>
  );
}