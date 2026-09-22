import { View, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { BackButton } from '../ui/BackButton';
import { HeaderBar } from '../layout/HeaderBar';
import { ModalMesa } from '../modals/ModalMesa';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { MesaReelCard } from '../menu/MesaReelCard';
import { SNAP_INTERVAL } from '@/constants/menuConstants';

export function MesasScreenLayout({
    rol = 'metre',
    userRol = 'metre',
    gestion,
    onCrearMesa,
    onAsignarCliente,
    onVerListaEspera,
    onBack,
}) {
    const {
        mesas = [],
        loading = true,
        refreshing = false,
        modalVisible = false,
        mesaSeleccionada = null,
        clienteAsignado = null,
        onRefresh,
        handleAbrirModalMesa,
        handleLiberarMesa,
        handleEliminarMesa,
        setModalVisible,
        ModalComponent,
    } = gestion;

    const esAdminOSupervisor = userRol === 'admin' || userRol === 'supervisor';
    const esMetre = rol === 'metre' || (userRol === 'metre' && !esAdminOSupervisor);
    const mostrarBotonCrear = (rol === 'admin' || rol === 'supervisor') && esAdminOSupervisor && onCrearMesa;

    const mesasVisibles = mesas.filter((mesa) => {
        if (esMetre && mesa.estado === 'ocupada' && !mesa.cliente_asignado_id) {
            return false;
        }
        return true;
    });

    return (
        <ScreenWrapper className="flex-1" edges={['left', 'right']}>
            {/* Header Bar superior al estilo Menú */}
            <HeaderBar subtitle="GESTIÓN DE MESAS" />

            {/* Título y Acciones de Encabezado */}
            <View className="flex-row justify-between items-center px-4 pt-2 pb-3">
                <View className="flex-row items-center gap-3">
                    {onBack && <BackButton onPress={onBack} />}
                    <TextApp className="text-3xl font-black text-accent-500">Mesas</TextApp>
                </View>

                {mostrarBotonCrear && (
                    <CustomButton
                        textContent="Nueva Mesa"
                        icon={<FontAwesome6 name="plus" size={14} color="#280C36" />}
                        variant="primary"
                        size="sm"
                        onPress={onCrearMesa}
                        containerClassName="px-4 py-2 rounded-full"
                        textClassName="font-extrabold text-xs"
                    />
                )}
            </View>

            {/* Lista Reel / Spinner / Estado Vacío */}
            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#8FD943" />
                    <TextApp className="text-white mt-4 font-semibold">Cargando mesas...</TextApp>
                </View>
            ) : (
                <FlatList
                    data={mesasVisibles}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <MesaReelCard
                            mesa={item}
                            clienteAsignado={clienteAsignado}
                            onOpenModal={handleAbrirModalMesa}
                            onEliminarMesa={handleEliminarMesa}
                            esAdminOSupervisor={esAdminOSupervisor}
                            rol={rol}
                        />
                    )}
                    pagingEnabled
                    snapToInterval={SNAP_INTERVAL}
                    decelerationRate="fast"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingTop: 4,
                        paddingBottom: 20,
                    }}
                    getItemLayout={(_, index) => ({
                        length: SNAP_INTERVAL,
                        offset: SNAP_INTERVAL * index,
                        index,
                    })}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#8FD943"
                            colors={['#8FD943']}
                        />
                    }
                    ListEmptyComponent={
                        <View className="flex-1 justify-center items-center py-16 px-6 bg-primary-700/50 rounded-2xl border border-dashed border-primary-400 mt-4 mx-3">
                            <FontAwesome6
                                name="chair"
                                size={50}
                                color="#ab57a8"
                                style={{ marginBottom: 16 }}
                            />
                            <TextApp className="text-white text-lg font-bold text-center mb-2">
                                No hay mesas registradas
                            </TextApp>
                            <TextApp className="text-bone-300 text-sm text-center">
                                {mostrarBotonCrear
                                    ? 'Presioná "Nueva Mesa" para registrar una en el sistema.'
                                    : 'Desliza hacia abajo para actualizar la lista de mesas.'}
                            </TextApp>
                        </View>
                    }
                />
            )}

            {/* Modal de Gestión de Mesa */}
            <ModalMesa
                userRol={userRol}
                visible={modalVisible}
                mesa={mesaSeleccionada}
                clienteAsignado={clienteAsignado}
                onClose={() => setModalVisible(false)}
                onLiberar={handleLiberarMesa}
                onOcuparManual={gestion.handleOcuparMesaManual}
                onLiberarManual={gestion.handleLiberarMesaManual}
                onAsignarCliente={onAsignarCliente}
                onVerListaEspera={onVerListaEspera}
            />

            {ModalComponent && <ModalComponent />}
        </ScreenWrapper>
    );
}
