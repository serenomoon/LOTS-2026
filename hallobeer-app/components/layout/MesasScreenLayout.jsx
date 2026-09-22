import { View, ScrollView, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { ModalMesa } from '../modals/ModalMesa';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { getTipoMesaInfo } from '@/constants';

export function MesasScreenLayout({
    rol = 'metre',
    userRol = 'metre',
    gestion,
    onCrearMesa,
    onAsignarCliente,
    onVerListaEspera,
    onBack,
}) {
    const insets = useSafeAreaInsets();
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

    const getTipoInfo = (tipo) => {
        const info = getTipoMesaInfo(tipo);
        return {
            ...info,
            icon: <FontAwesome6 name={info.icon} size={20} color={info.color} />
        };
    };

    const dynamicPaddingTop = Math.max(insets.top, 12);

    return (
        <ScreenWrapper noPadding edges={['left', 'right']}>
            <View 
                style={{ paddingTop: dynamicPaddingTop }} 
                className="-mx-4 flex-row justify-between items-center px-5 pb-3 bg-primary-800 border-b border-primary-500/20"
            >
                {onBack && (
                    <TouchableOpacity onPress={onBack} className="mr-3 p-1">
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
                ) : mesasVisibles.length === 0 ? (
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
                        {mesasVisibles.map((mesa) => {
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
                onOcuparManual={gestion.handleOcuparMesaManual}
                onLiberarManual={gestion.handleLiberarMesaManual}
                onAsignarCliente={onAsignarCliente}
                onVerListaEspera={onVerListaEspera}
            />

            {ModalComponent && <ModalComponent />}
        </ScreenWrapper>
    );
}
