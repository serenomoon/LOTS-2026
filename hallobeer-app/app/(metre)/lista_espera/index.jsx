// app/(metre)/lista_espera/index.tsx
import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { TextApp, ActionCard, HeaderBar, SectionHeader, SearchBar } from '@/components';
import { useListaEspera } from '@/hooks';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { AgregarClienteEsperaModal } from '@/components/AgregarClienteEsperaModal';
import { SeleccionarMesaModal } from '@/components/SeleccionarMesaModal';

export default function ListaEsperaScreen() {
  const [showAgregarModal, setShowAgregarModal] = useState(false);

  const {
    clientesFiltrados,
    totalEnEspera,
    loading,
    busqueda,
    setBusqueda,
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

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="GESTIÓN DE RECEPCIÓN" />

      {/* CABECERA DE SECCIÓN */}
      <SectionHeader
        title="Lista de Espera"
        count={totalEnEspera}
        subtitle="Asigná mesas y gestioná el ingreso al salón"
        actionIcon={<FontAwesome6 name="user-plus" size={18} color="#1a1a2e" />}
        actionButtonClassName="bg-accent-500 p-2.5 rounded-full"
        onActionPress={() => setShowAgregarModal(true)}
      />

      {/* BUSCADOR */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre o DNI..."
        onClear={() => setBusqueda('')}
      />

      {/* LISTA DE TARJETAS (FLATLIST) */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando lista de espera...</TextApp>
        </View>
      ) : clientesFiltrados.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-3xl mb-2">🎉</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            {busqueda ? 'No se encontraron coincidencias' : '¡No hay clientes en espera!'}
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            {busqueda ? 'Probá buscando con otro término' : 'Todos los clientes ingresaron al salón'}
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
              subtitle={`• DNI: ${item.dni}`}
              detailText={null}
              timeAgo={item.tiempo_espera}
              statusBadgeText="En espera de asignación"
              acceptText="Asignar Mesa"
              acceptIcon={<FontAwesome6 name="chair" size={14} color="#fff" />}
              acceptVariant="primary"
              onAccept={() => handleAsignarMesa(item)}
              rejectText="Quitar"
              rejectIcon={<FontAwesome6 name="times" size={14} color="#fff" />}
              rejectVariant="secondary"
              onReject={() => handleCancelarEspera(item)}
            />
          )}
        />
      )}

      {/* Modal para agregar cliente a lista de espera */}
      <AgregarClienteEsperaModal
        visible={showAgregarModal}
        onClose={() => setShowAgregarModal(false)}
        onAgregado={handleClienteAgregado}
      />

      {/* ✅ Modal para seleccionar mesa */}
      <SeleccionarMesaModal
        visible={showSelectorMesa}
        mesas={mesasDisponibles}
        cliente={clienteSeleccionado}
        onClose={() => setShowSelectorMesa(false)}
        onSeleccionar={handleSeleccionarMesa}
      />

      {/* ModalComponent */}
      {modalElement}
    </SafeAreaView>
  );
}