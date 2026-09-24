import { useState } from 'react';
import { View, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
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

    const [filtroEstado, setFiltroEstado] = useState('todas');
    const [containerHeight, setContainerHeight] = useState(0);

    const cardHeightCalculated = containerHeight > 0 ? containerHeight - 12 : undefined;
    const snapIntervalCalculated = containerHeight > 0 ? containerHeight : SNAP_INTERVAL;

    const esAdminOSupervisor = userRol === 'admin' || userRol === 'supervisor';
    const esMetre = rol === 'metre' || (userRol === 'metre' && !esAdminOSupervisor);
    const mostrarBotonCrear = (rol === 'admin' || rol === 'supervisor') && esAdminOSupervisor && onCrearMesa;

    const mesasVisibles = mesas.filter((mesa) => {
        if (esMetre && mesa.estado === 'ocupada' && !mesa.cliente_asignado_id) {
            return false;
        }
        if (filtroEstado === 'libres') return mesa.estado === 'libre';
        if (filtroEstado === 'ocupadas') return mesa.estado === 'ocupada';
        return true;
    });

    const contadores = {
        todas: mesas.length,
        libres: mesas.filter(m => m.estado === 'libre').length,
        ocupadas: mesas.filter(m => m.estado === 'ocupada').length,
    };

    return (
        <ScreenWrapper className="flex-1" edges={['left', 'right']}>
            <HeaderBar subtitle="GESTIÓN DE MESAS" />

            {/* Título y Acciones */}
            <View className="flex-row justify-between items-center px-4 pt-2 pb-3">
                <TextApp className="text-3xl font-black text-accent-500">Mesas</TextApp>

                {mostrarBotonCrear && (
                    <CustomButton
                        textContent="Nueva Mesa"
                        icon={<FontAwesome6 name="plus" size={14} color="#280C36" />}
                        variant="primary"
                        size="sm"
                        onPress={onCrearMesa}
                        containerClassName="px-4 py-2 rounded-full"
                        textClassName="font-extrabold text-base"
                    />
                )}
            </View>

            {/* Filtros de estado */}
            <View className="flex-row gap-2 px-4 pb-3">
                {[
                    { id: 'todas', label: 'Todas', icon: 'layer-group' },
                    { id: 'libres', label: 'Libres', icon: 'chair' },
                    { id: 'ocupadas', label: 'Ocupadas', icon: 'user-group' },
                ].map((f) => {
                    const activo = filtroEstado === f.id;
                    return (
                        <TouchableOpacity
                            key={f.id}
                            onPress={() => setFiltroEstado(f.id)}
                            className={`flex-row items-center gap-2 px-3 py-2 rounded-full border-2 ${
                                activo
                                    ? 'bg-accent-500 border-accent-500'
                                    : 'bg-primary-700 border-primary-400/40'
                            }`}
                        >
                            <FontAwesome6
                                name={f.icon}
                                size={12}
                                color={activo ? '#280C36' : '#ab57a8'}
                            />
                            <TextApp
                                className={`text-sm font-bold ${
                                    activo ? 'text-primary-900' : 'text-white'
                                }`}
                            >
                                {f.label} ({contadores[f.id]})
                            </TextApp>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Lista / Spinner / Estado Vacío */}
            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#8FD943" />
                    <TextApp className="text-white mt-4 font-semibold">Cargando mesas...</TextApp>
                </View>
            ) : (
                <View className="flex-1" onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}>
                    <FlatList
                        data={mesasVisibles}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <MesaReelCard
                                mesa={item}
                                onOpenModal={handleAbrirModalMesa}
                                onEliminarMesa={handleEliminarMesa}
                                esAdminOSupervisor={esAdminOSupervisor}
                                rol={rol}
                                cardHeight={cardHeightCalculated}
                            />
                        )}
                        pagingEnabled
                        snapToInterval={snapIntervalCalculated}
                        decelerationRate="fast"
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingTop: 4, paddingBottom: 20 }}
                        getItemLayout={(_, index) => ({
                            length: snapIntervalCalculated,
                            offset: snapIntervalCalculated * index,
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
                                    name={filtroEstado === 'ocupadas' ? 'user-group' : 'chair'}
                                    size={50}
                                    color="#ab57a8"
                                    style={{ marginBottom: 16 }}
                                />
                                <TextApp className="text-white text-lg font-bold text-center mb-2">
                                    {filtroEstado === 'todas' && 'No hay mesas registradas'}
                                    {filtroEstado === 'libres' && 'No hay mesas libres'}
                                    {filtroEstado === 'ocupadas' && 'No hay mesas ocupadas'}
                                </TextApp>
                                <TextApp className="text-bone-300 text-sm text-center">
                                    {filtroEstado === 'todas'
                                        ? (mostrarBotonCrear
                                            ? 'Presioná "Nueva Mesa" para registrar una en el sistema.'
                                            : 'Desliza hacia abajo para actualizar la lista de mesas.')
                                        : 'Probá con otro filtro o desliza hacia abajo para actualizar.'}
                                </TextApp>
                            </View>
                        }
                    />
                </View>
            )}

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