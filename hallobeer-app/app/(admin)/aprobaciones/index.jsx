import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { ScreenWrapper, TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar, EmptyState } from '@/components';
import { useAprobacionesClientes } from '@/hooks';

export default function AprobacionesScreen() {
  const {
    clientesFiltrados,
    totalPendientes,
    loading,
    busqueda,
    setBusqueda,
    handleAprobar,
    handleRechazar,
    modalElement,
  } = useAprobacionesClientes();

  const verDetalleFotos = (cliente) => {
    // Próximamente modal comparativa de fotos DNI
  };

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="APROBACIÓN DE ACCESOS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Clientes Pendientes"
        count={totalPendientes}
        subtitle="Revisá y validá nuevos accesos al bar"
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre, correo..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE SOLICITUDES (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-sm text-primary-300 mt-2">Cargando solicitudes...</TextApp>
        </View>
      ) : clientesFiltrados.length === 0 ? (
        <EmptyState
          icon="🎉"
          title={busqueda ? 'No se encontraron coincidencias' : '¡No hay solicitudes pendientes!'}
          subtitle={busqueda ? 'Probá buscando con otro término' : 'Todas las solicitudes han sido procesadas'}
        />
      ) : (
        <FlatList
          data={clientesFiltrados}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <ActionCard
              imageUri={item.foto_url}
              title={`${item.nombre} ${item.apellido}`}
              subtitle={`DNI: ${item.dni}`}
              detailText={item.email}
              timeAgo="Reciente"
              statusBadgeText="DNI Frente y Dorso adjunto"
              onDetailPress={() => verDetalleFotos(item)}
              onAccept={() => handleAprobar(item)}
              onReject={() => handleRechazar(item)}
            />
          )}
        />
      )}

      {modalElement}
    </ScreenWrapper>
  );
}