import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { TextApp } from '../ui/text';
import { ActionCard } from '../ui/ActionCard';
import { SearchBar } from '../ui/SearchBar';
import { SectionHeader } from '../ui/SectionHeader';
import { EmptyState } from '../ui/EmptyState';
import { HeaderBar } from './HeaderBar';

export function ComandaPendienteLayout({
  tipo = 'plato',
  bebidasFiltradas = [],
  comidasFiltradas = [],
  totalBebidas = 0,
  totalComidas = 0,
  loading = false,
  busqueda = '',
  setBusqueda,
  handleTomarPedido,
  handleMarcarListo,
  handleRechazarPedido,
  modalElement
}) {
  const isBar = tipo === 'bebida';
  const listaItems = isBar ? bebidasFiltradas : comidasFiltradas;

  return (
    <ScreenWrapper className="px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle={isBar ? "BARRA DE BEBIDAS" : "PANEL DE COCINA"} />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title={isBar ? "Bebidas en Barra" : "Comidas en Marcha"}
        count={listaItems.length}
        subtitle={isBar ? "Marcha de tragos, cervezas y aviso a salón" : "Preparación de comanda y aviso a salón"}
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder={isBar ? "Buscar por mesa (ej: 4), cliente o bebida..." : "Buscar por mesa (ej: 4), cliente o plato..."}
        onClear={() => setBusqueda && setBusqueda('')}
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
        <View className="flex-1 justify-center items-center pb-8">
          <EmptyState
            icon={isBar ? "champagne-glasses" : "utensils"}
            title={isBar ? "No hay bebidas pendientes" : "No hay comanda en marcha"}
            message={isBar ? "Las bebidas confirmadas por el mozo aparecerán aquí." : "Los platos en preparación aparecerán en esta sección."}
          />
        </View>
      ) : (
        <FlatList
          data={listaItems}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const esConfirmado = item.estadoMiSector === 'pendiente';
            const resumenText = isBar ? item.bebidas_resumen : item.platos_resumen;
            const otroNombre = isBar ? 'Cocina' : 'Barra';
            const esperandoOtroSector = !esConfirmado && item.esMixto && item.estadoOtroSector === 'pendiente';

            let statusBadge = "🟡 Pendiente de aceptación";
            if (esConfirmado) {
              if (item.esMixto) {
                if (item.estadoOtroSector === 'en_preparacion' || item.estadoOtroSector === 'listo') {
                  statusBadge = `🟡 Pendiente tuyo (${otroNombre} ya aceptó)`;
                } else {
                  statusBadge = `🟡 Pendiente (${otroNombre} y tuyo)`;
                }
              } else {
                statusBadge = "🟡 Pendiente de aceptación";
              }
            } else {
              if (item.esMixto && item.estadoOtroSector === 'pendiente') {
                statusBadge = `⏳ Aceptado por ti (Esperando ${otroNombre})`;
              } else if (isBar) {
                statusBadge = "🍹 En preparación en barra";
              } else {
                statusBadge = "👨‍🍳 En preparación";
              }
            }

            let acceptText = "Marcar Listo";
            if (esConfirmado) {
              acceptText = "Aceptar";
            } else if (esperandoOtroSector) {
              acceptText = `⏳ Esperando ${otroNombre}`;
            }

            return (
              <ActionCard
                imageUri={item.foto_url}
                title={item.cliente}
                tableNumber={item.mesa_numero}
                subtitle={null}
                detailText={`${isBar ? '🍺' : '🍳'} ${resumenText}`}
                details={item.detalle || []}
                timeAgo={item.tiempo_transcurrido}
                statusBadgeText={statusBadge}
                detailButtonText="Ver detalles"
                acceptText={acceptText}
                acceptDisabled={esperandoOtroSector}
                rejectText={esConfirmado ? "Rechazar" : null}
                onAccept={
                  esConfirmado
                    ? () => handleTomarPedido(item)
                    : esperandoOtroSector
                      ? null
                      : () => handleMarcarListo(item)
                }
                onReject={esConfirmado ? () => handleRechazarPedido(item) : null}
              />
            );
          }}
        />
      )}

      {modalElement}
    </ScreenWrapper>
  );
}
