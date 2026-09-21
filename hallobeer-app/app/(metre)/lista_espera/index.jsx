import { View, FlatList, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { ScreenWrapper, TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { useListaEspera } from '@/hooks';
import { FontAwesome6 } from '@expo/vector-icons';
import { AgregarClienteEsperaModal, SeleccionarMesaModal } from '@/components';

export default function ListaEsperaScreen() {
  const [showAgregarModal, setShowAgregarModal] = useState(false);

  const {
    clientesFiltrados,
    totalEnEspera,
    totalRegistrados,
    totalAnonimos,
    loading,
    busqueda,
    setBusqueda,
    filtroTipo,
    setFiltroTipo,
    handleAsignarMesa,
    handleCancelarEspera,
    modalElement,
    refetch,
    showSelectorMesa,
    mesasDisponibles,
    clienteSeleccionado,
    handleSeleccionarMesa,
    setShowSelectorMesa,
  } = useListaEspera();

  const handleClienteAgregado = () => {
    refetch?.();
  };

  const FILTROS = [
    { id: 'todos', label: 'Todos', count: totalEnEspera, icon: 'users', color: '#2b9e82' },
    { id: 'registrados', label: 'Registrados', count: totalRegistrados, icon: 'user-check', color: '#8FD943' },
    { id: 'anonimos', label: 'Anónimos', count: totalAnonimos, icon: 'user-secret', color: '#9A46CB' },
  ];

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="GESTIÓN DE RECEPCIÓN" />

      <SectionHeader
        title="Lista de Espera"
        count={totalEnEspera}
        subtitle="Asigná mesas y gestioná el ingreso al salón"
      />

      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre o DNI..."
        onClear={() => setBusqueda('')}
      />

      {/* ✅ BOTONES DE FILTRO */}
      <View className="flex-row gap-2 mb-3">
        {FILTROS.map((f) => {
          const activo = filtroTipo === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFiltroTipo(f.id)}
              className={`flex-1 py-2 rounded-xl border-2 flex-row items-center justify-center ${
                activo
                  ? 'border-white/40'
                  : 'bg-primary-700/60 border-primary-500/30'
              }`}
              style={activo ? { backgroundColor: f.color } : {}}
            >
              <FontAwesome6
                name={f.icon}
                size={14}
                color={activo ? '#fff' : '#9ca3af'}
              />
              <TextApp
                className={`ml-1.5 text-[11px] font-bold ${
                  activo ? 'text-white' : 'text-gray-300'
                }`}
              >
                {f.label} ({f.count})
              </TextApp>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* LISTA */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando lista de espera...</TextApp>
        </View>
      ) : clientesFiltrados.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-3xl mb-2">🎉</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            {busqueda || filtroTipo !== 'todos'
              ? 'No se encontraron coincidencias'
              : '¡No hay clientes en espera!'}
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            {busqueda || filtroTipo !== 'todos'
              ? 'Probá con otro filtro o término'
              : 'Todos los clientes ingresaron al salón'}
          </TextApp>
        </View>
      ) : (
        <FlatList
          data={clientesFiltrados}
          keyExtractor={(item) => item.lista_espera_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <ActionCard
              imageUri={item.foto_url}
              title={`${item.nombre} ${item.apellido}`}
              subtitle={`• DNI: ${item.dni}`}
              detailText={null}
              timeAgo={item.tiempo_espera}
              statusBadgeText={
                item.esAnonimo
                  ? '👤 Cliente Anónimo'
                  : '✅ Cliente Registrado'
              }
              statusBadgeColor={item.esAnonimo ? '#9A46CB' : '#8FD943'}
              acceptText="Asignar Mesa"
              acceptIcon={<FontAwesome6 name="chair" size={14} color="#fff" />}
              acceptVariant="primary"
              onAccept={() => handleAsignarMesa(item)}
              rejectText="Quitar"
              rejectIcon={<FontAwesome6 name="xmark" size={14} color="#fff" />}
              rejectVariant="secondary"
              onReject={() => handleCancelarEspera(item)}
            />
          )}
        />
      )}

      <AgregarClienteEsperaModal
        visible={showAgregarModal}
        onClose={() => setShowAgregarModal(false)}
        onAgregado={handleClienteAgregado}
      />

      <SeleccionarMesaModal
        visible={showSelectorMesa}
        mesas={mesasDisponibles}
        cliente={clienteSeleccionado}
        onClose={() => setShowSelectorMesa(false)}
        onSeleccionar={handleSeleccionarMesa}
      />

      {modalElement}
    </ScreenWrapper>
  );
}