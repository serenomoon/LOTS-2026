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
  const MOCK_COMANDAS = [
    {
      id: 'mock-c1',
      mesa_numero: 3,
      cliente: 'Saulo Fernández',
      foto_url: 'https://i.pravatar.cc/150?img=33',
      tiempo_transcurrido: '6 min',
      estado: 'confirmado',
      bebidas_resumen: '2x IPA Neón 500ml',
      platos_resumen: '1x Hamburguesa HalloBeer + Papas',
      detalle: [
        { nombre: isBar ? 'IPA Neón 500ml' : 'Hamburguesa HalloBeer doble carne', cantidad: 2 },
        { nombre: isBar ? 'Pinta Porter Kraft' : 'Papas rústicas con cheddar', cantidad: 1 },
      ],
    },
  ];

  const listaItems = isBar ? bebidasFiltradas : comidasFiltradas;
  const itemsAMostrar = listaItems.length > 0 ? listaItems : MOCK_COMANDAS;

  return (
    <ScreenWrapper className="px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle={isBar ? "BARRA DE BEBIDAS" : "PANEL DE COCINA"} />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title={isBar ? "Bebidas en Barra" : "Comidas en Marcha"}
        count={itemsAMostrar.length}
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
      ) : (
        <FlatList
          data={itemsAMostrar}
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
                title={item.cliente}
                tableNumber={item.mesa_numero}
                subtitle={null}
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
                acceptText={esConfirmado ? "Aceptar" : "Marcar Listo"}
                rejectText={esConfirmado ? "Rechazar" : null}
                onAccept={() => (esConfirmado ? handleTomarPedido(item) : handleMarcarListo(item))}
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
