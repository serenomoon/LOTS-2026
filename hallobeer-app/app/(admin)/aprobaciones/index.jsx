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

  const MOCK_CLIENTES = [
    {
      id: 'mock-1',
      nombre: 'Franco',
      apellido: 'Espósito',
      dni: '40123456',
      email: 'franco.esposito@gmail.com',
      foto_url: 'https://i.pravatar.cc/150?img=12',
    },
  ];

  const listaAMostrar = clientesFiltrados.length > 0 ? clientesFiltrados : MOCK_CLIENTES;

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="APROBACIÓN DE ACCESOS" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Clientes Pendientes"
        count={listaAMostrar.length}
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
      ) : (
        <FlatList
          data={listaAMostrar}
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
              statusBadgeText="Solicitud de registro"
              acceptText="Aprobar"
              rejectText="Rechazar"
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