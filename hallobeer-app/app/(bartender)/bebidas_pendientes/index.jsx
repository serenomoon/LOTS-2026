import { View, FlatList, ActivityIndicator, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar } from '@/components';
import { useBebidasBar } from '@/hooks';
import { Ionicons } from '@expo/vector-icons';

export default function BebidasPendientesScreen() {
  const {
    bebidasFiltradas,
    totalBebidas,
    loading,
    busqueda,
    setBusqueda,
    handleMarcarListo,
    modalElement,
  } = useBebidasBar();

  return (
    <SafeAreaView className="flex-1 bg-background px-4 pt-2" edges={['top', 'left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="BARRA DE BEBIDAS" />

      {/* TITULO DE SECCIÓN Y CONTADOR */}
      <View className="flex-row items-center justify-between mb-3">
        <View>
          <View className="flex-row items-center gap-x-2">
            <Text className="text-xl font-bold text-bone-100">Bebidas en Barra</Text>
            <View className="bg-accent-500 px-2 py-0.5 rounded-full">
              <Text className="text-xs font-bold text-primary-900">{totalBebidas}</Text>
            </View>
          </View>
          <Text className="text-xs text-primary-300">Marcha de tragos, cervezas y aviso a salón</Text>
        </View>
      </View>

      {/* BUSCADOR POR MESA O BEBIDA */}
      <View className="bg-primary-800/80 border border-primary-500/40 rounded-xl px-3 py-2 flex-row items-center mb-3">
        <Ionicons name="search-outline" size={18} color="#9ca3af" style={{ marginRight: 8 }} />
        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por mesa (ej: 4), cliente o bebida..."
          placeholderTextColor="#9ca3af"
          className="flex-1 text-sm text-bone-100 font-body p-0"
        />
        {busqueda.length > 0 && (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-circle" size={18} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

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
          renderItem={({ item }) => (
            <ActionCard
              imageUri={item.foto_url}
              title={`Mesa #${item.mesa_numero} — ${item.cliente}`}
              subtitle={`🍹 ${item.tiempo_transcurrido}`}
              detailText={`🍺 ${item.bebidas_resumen}`}
              details={item.detalle || []}
              timeAgo={item.tiempo_transcurrido}
              statusBadgeText="En marcha en barra"
              detailButtonText="Ver detalles"
              onAccept={() => handleMarcarListo(item)}
            />
          )}
        />
      )}

      {modalElement}
    </SafeAreaView>
  );
}