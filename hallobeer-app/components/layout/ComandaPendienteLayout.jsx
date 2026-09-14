import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { usePedidosBar, usePedidosCocina } from '@/hooks';

export function ComandaPendienteLayout({ tipo = 'cocina' }) {
  const isBar = tipo === 'bar';

  const barData = usePedidosBar();
  const cocinaData = usePedidosCocina();

  const data = isBar ? barData : cocinaData;

  const {
    bebidasFiltradas,
    comidasFiltradas,
    totalBebidas,
    totalComidas,
    loading,
    busqueda,
    setBusqueda,
    handleTomarPedido,
    handleMarcarListo,
    handleRechazarPedido,
    modalElement
  } = data;

  const listaItems = isBar ? bebidasFiltradas : comidasFiltradas;
  const totalCount = isBar ? totalBebidas : totalComidas;

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle={isBar ? "BARRA DE BEBIDAS" : "PANEL DE COCINA"} />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title={isBar ? "Bebidas en Barra" : "Comidas en Marcha"}
        count={totalCount}
        subtitle={isBar ? "Marcha de tragos, cervezas y aviso a salón" : "Preparación de comanda y aviso a salón"}
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder={isBar ? "Buscar por mesa (ej: 4), cliente o bebida..." : "Buscar por mesa (ej: 4), cliente o plato..."}
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE COMANDAS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">
            {isBar ? "Cargando comanda de barra..." : "Cargando comanda de cocina..."}
          </TextApp>
        </View>
      ) : listaItems.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-3xl mb-2">{isBar ? "🍹" : "👨‍🍳"}</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            {busqueda ? 'No se encontraron coincidencias' : isBar ? '¡Barra al día!' : '¡Cocina al día!'}
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            {busqueda
              ? 'Probá buscando con otro número de mesa'
              : isBar
                ? 'No hay bebidas pendientes en la barra'
                : 'No hay platos pendientes en la comanda'}
          </TextApp>
        </View>
      ) : (
        <FlatList
          data={listaItems}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const esConfirmado = item.estado === 'confirmado';
            const resumenText = isBar ? item.bebidas_resumen : item.platos_resumen;
            const emojiIcon = isBar ? '🍹' : '👨‍🍳';

            return (
              <ActionCard
                imageUri={item.foto_url}
                title={`Mesa #${item.mesa_numero} — ${item.cliente}`}
                subtitle={`${emojiIcon} ${item.tiempo_transcurrido}`}
                detailText={`${isBar ? '🍺' : '🍳'} ${resumenText}`}
                details={item.detalle || []}
                timeAgo={item.tiempo_transcurrido}
                statusBadgeText={
                  esConfirmado
                    ? "🟡 Pendiente de aceptación"
                    : isBar
                      ? "🍹 En preparación en barra"
                      : "👨‍🍳 En preparación"
                }
                detailButtonText="Ver detalles"
                onAccept={() => (esConfirmado ? handleTomarPedido(item) : handleMarcarListo(item))}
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
