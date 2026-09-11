import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { useAprobacionesClientes } from '@/hooks';
import { Ionicons } from '@expo/vector-icons';

export default function AprobacionesScreen() {
  const {
    clientesFiltrados,
    totalClientes,
    loading,
    busqueda,
    setBusqueda,
    handleAprobar,
    handleRechazar,
    handleAprobarTodos,
    modalElement,
  } = useAprobacionesClientes();

  const verDetalleFotos = (cliente) => {
    // Próximamente modal comparativa de fotos DNI
  };

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Clientes Pendientes"
        count={totalClientes}
        subtitle="Revisá y validá nuevos accesos al bar"
        actionLabel={totalClientes > 0 ? "Aprobar Todos" : null}
        actionIcon={totalClientes > 0 ? <Ionicons name="checkmark-done" size={16} color="#8FD943" style={{ marginRight: 4 }} /> : null}
        onActionPress={totalClientes > 0 ? handleAprobarTodos : null}
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre, DNI o email..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE TARJETAS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-sm text-primary-300 mt-2">Cargando solicitudes...</TextApp>
        </View>
      ) : clientesFiltrados.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-4xl mb-2">🎉</Text>
          <TextApp className="text-lg font-bold text-bone-100 text-center mb-1">
            {busqueda ? 'No se encontraron coincidencias' : '¡No hay solicitudes pendientes!'}
          </TextApp>
          <TextApp className="text-sm text-primary-300 text-center">
            {busqueda ? 'Probá buscando con otro término' : 'Todas las solicitudes han sido procesadas'}
          </TextApp>
        </View>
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
    </SafeAreaView>
  );
}