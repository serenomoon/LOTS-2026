import { View, FlatList, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper, TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar, FilterChips, EmptyState } from '@/components';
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

  const MOCK_ESPERA = [
    {
      lista_espera_id: 'mock-e1',
      nombre: 'Axel',
      apellido: 'Gómez',
      dni: '38999111',
      foto_url: 'https://i.pravatar.cc/150?img=68',
      tiempo_espera: '12 min',
      esAnonimo: false,
    },
    {
      lista_espera_id: 'mock-e2',
      nombre: 'Cliente',
      apellido: 'Anónimo #4',
      dni: '12345678',
      foto_url: null,
      tiempo_espera: '5 min',
      esAnonimo: true,
    },
  ];

  const listaAMostrar = clientesFiltrados.length > 0 ? clientesFiltrados : MOCK_ESPERA;

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="GESTIÓN DE RECEPCIÓN" />

      <SectionHeader
        title="Lista de Espera"
        count={listaAMostrar.length}
        subtitle="Asigná mesas y gestioná el ingreso al salón"
      />

      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre o DNI..."
        onClear={() => setBusqueda('')}
      />

      {/* ✅ BOTONES DE FILTRO CON SCROLL HORIZONTALL */}
      <FilterChips
        options={FILTROS}
        selectedId={filtroTipo}
        onSelect={setFiltroTipo}
        containerClassName="mb-4"
      />

      {/* LISTA */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando lista de espera...</TextApp>
        </View>
      ) : (
        <FlatList
          data={listaAMostrar}
          keyExtractor={(item) => item.lista_espera_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <ActionCard
              imageUri={item.foto_url}
              title={`${item.nombre} ${item.apellido}`}
              subtitle={`DNI: ${item.dni}`}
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
              rejectVariant="danger"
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