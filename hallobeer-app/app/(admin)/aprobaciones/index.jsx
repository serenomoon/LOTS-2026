import { View, FlatList, ActivityIndicator, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextApp, ActionCard, HeaderBar } from '@/components';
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
      {/* CABECERA SUPERIOR RESTOBAR (REUTILIZABLE) */}
      <HeaderBar />

      {/* TITULO DE SECCIÓN Y BOTÓN APROBAR TODOS */}
      <View className="flex-row items-center justify-between mb-3 mt-1">
        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-x-2">
            <Text className="text-xl font-bold text-bone-100">Clientes Pendientes</Text>
            <View className="bg-primary-500 px-2 py-0.5 rounded-full">
              <Text className="text-xs font-bold text-white">{totalClientes}</Text>
            </View>
          </View>
          <Text className="text-xs font-medium text-bone-300 mt-0.5">Revisá y validá nuevos accesos al bar</Text>
        </View>

        {totalClientes > 0 && (
          <TouchableOpacity
            onPress={handleAprobarTodos}
            activeOpacity={0.8}
            className="bg-primary-800 border border-primary-400 px-3 py-1.5 rounded-xl flex-row items-center shadow-md"
          >
            <Ionicons name="checkmark-done" size={16} color="#8FD943" style={{ marginRight: 4 }} />
            <Text className="text-xs font-extrabold text-accent-400">Aprobar Todos</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* BUSCADOR */}
      <View className="bg-primary-800/80 border border-primary-500/40 rounded-xl px-3.5 py-2.5 flex-row items-center mb-4">
        <Ionicons name="search-outline" size={20} color="#9ca3af" style={{ marginRight: 10 }} />
        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por nombre, DNI o email..."
          placeholderTextColor="#9ca3af"
          className="flex-1 text-base text-bone-100 font-body p-0"
        />
        {busqueda.length > 0 && (
          <TouchableOpacity onPress={() => setBusqueda('')}>
            <Ionicons name="close-circle" size={20} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>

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