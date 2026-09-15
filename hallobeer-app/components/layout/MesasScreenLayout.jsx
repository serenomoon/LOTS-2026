import { View, ScrollView, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { ModalMesa } from '../modals/ModalMesa';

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
    const mostrarBotonCrear = (rol === 'admin' || rol === 'supervisor') && esAdminOSupervisor && onCrearMesa;

    const getTipoInfo = (tipo) => {
        const tipos = {
            'vip': { icon: <FontAwesome6 name="star" size={20} color="#F59E0B" />, color: '#F59E0B', label: 'VIP' },
            'estandar': { icon: <FontAwesome6 name="chair" size={20} color="#3B82F6" />, color: '#3B82F6', label: 'Estándar' },
            'movilidad_reducida': { icon: <FontAwesome6 name="wheelchair" size={20} color="#10B981" />, color: '#10B981', label: 'Movilidad Reducida' },
        };
        return tipos[tipo] || { icon: <FontAwesome6 name="chair" size={20} color="#6B7280" />, color: '#6B7280', label: tipo || 'Estándar' };
    };

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row justify-between items-center px-5 pt-12 pb-3 bg-primary-800 border-b border-primary-500/20">
                {onBack && (
                    <TouchableOpacity onPress={onBack} className="mr-3">
                        <TextApp className="text-secondary-400 text-lg font-bold">←</TextApp>
                    </TouchableOpacity>
                )}
                <TextApp className="text-xl font-bold text-primary-100 flex-1 text-center">
                    Gestión de Mesas
                </TextApp>
                {mostrarBotonCrear && (
                    <CustomButton
                        textContent="Nueva Mesa"
                        icon={<FontAwesome6 name="plus" size={14} color="white" />}
                        variant="primary"
                        size="sm"
                        onPress={onCrearMesa}
                    />
                )}
            </View>

            <ScrollView
                className="flex-1 px-4"
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f59e0b" />
                }
            >
                {loading ? (
                    <View className="flex-1 justify-center items-center py-10">
                        <TextApp className="text-primary-200">Cargando mesas...</TextApp>
                    </View>
                ) : mesas.length === 0 ? (
                    <View className="flex-1 justify-center items-center py-10">
                        <TextApp className="text-primary-100 text-center font-bold text-lg">
                            No hay mesas registradas
                        </TextApp>
                        {mostrarBotonCrear && (
                            <TextApp className="text-primary-300 text-center mt-2">
                                Presioná "Nueva Mesa" para crear una
                            </TextApp>
                        )}
                    </View>
                ) : (
                    <View className="flex-row flex-wrap justify-between py-4">
                        {mesas.map((mesa) => {
                            const tipoInfo = getTipoInfo(mesa.tipo);
                            const isLibre = mesa.estado === 'libre';

                            return (
                                <TouchableOpacity
                                    key={mesa.id}
                                    className={`w-[48%] bg-primary-700/80 rounded-xl p-4 mb-4 border-2 ${isLibre ? 'border-primary-400' : 'border-error'
                                        }`}
                                    onPress={() => handleAbrirModalMesa(mesa)}
                                    onLongPress={() => {
                                        if (esAdminOSupervisor && rol === 'admin') {
                                            handleEliminarMesa(mesa, esAdminOSupervisor);
                                        }
                                    }}
                                    delayLongPress={600}
                                    activeOpacity={0.7}
                                >
                                    {mesa.foto && (
                                        <Image
                                            source={{ uri: mesa.foto }}
                                            className="w-full h-20 rounded-lg mb-2 border border-primary-500/30"
                                            resizeMode="cover"
                                        />
                                    )}

                                    <View className="flex-row justify-between items-center mb-2">
                                        <TextApp className="text-primary-100 text-lg font-bold">
                                            Mesa {mesa.numero}
                                        </TextApp>
                                        <View
                                            className={`px-2 py-1 rounded-full ${isLibre ? 'bg-primary-500' : 'bg-error'
                                                }`}
                                        >
                                            <TextApp className="text-white text-xs font-bold">
                                                {isLibre ? 'LIBRE' : 'OCUPADA'}
                                            </TextApp>
                                        </View>
                                    </View>

                                    <View className="flex-row items-center gap-2">
                                        <View className="mr-2">
                                            {tipoInfo.icon}
                                        </View>
                                    </View>

                                    {!isLibre && mesa.cliente_asignado_id && (
                                        <TextApp className="text-primary-300 text-[10px] mt-1">
                                            👤 Cliente asignado
                                        </TextApp>
                                    )}

                                    <TextApp className="text-primary-300/70 text-[10px] mt-2 text-center">
                                        Tocá para gestionar
                                    </TextApp>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            <ModalMesa
                userRol={userRol}
                visible={modalVisible}
                mesa={mesaSeleccionada}
                clienteAsignado={clienteAsignado}
                onClose={() => setModalVisible(false)}
                onLiberar={handleLiberarMesa}
                onAsignarCliente={onAsignarCliente}
                onVerListaEspera={onVerListaEspera}
            />

            {ModalComponent && <ModalComponent />}
        </View>
    );
}
