import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { TextApp, CustomButton, useModal } from '@/components';
import { mesaService } from '@/services';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/hooks';

export default function MesasAdminScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showAlert, ModalComponent } = useModal();
    const [mesas, setMesas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        cargarMesas();
    }, []);

    const cargarMesas = async () => {
        try {
            setLoading(true);
            const result = await mesaService.getAll();

            if (!result.ok) {
                showAlert('Error', result.error);
                return;
            }

            setMesas(result.data || []);
        } catch (error) {
            console.error('Error cargando mesas:', error);
            showAlert('Error', 'No se pudieron cargar las mesas');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        cargarMesas();
    };

    // 👇 Función corregida para cambiar estado (libre/ocupada)
    const toggleEstadoMesa = async (mesa) => {
        try {
            const nuevoEstado = mesa.estado === 'libre' ? 'ocupada' : 'libre';

            const result = await mesaService.cambiarEstado(mesa.id, nuevoEstado);

            if (!result.ok) {
                showAlert('Error', result.error);
                return;
            }

            // Actualizar localmente
            setMesas(mesas.map(m =>
                m.id === mesa.id ? { ...m, estado: nuevoEstado } : m
            ));

            Haptics.notificationAsync(
                nuevoEstado === 'libre'
                    ? Haptics.NotificationFeedbackType.Success
                    : Haptics.NotificationFeedbackType.Warning
            );
        } catch (error) {
            console.error('Error actualizando mesa:', error);
            showAlert('Error', 'No se pudo actualizar la mesa');
        }
    };

    const getTipoInfo = (tipo) => {
        const tipos = {
            'vip': { icon: '⭐', color: '#F59E0B', label: 'VIP' },
            'estandar': { icon: '🪑', color: '#3B82F6', label: 'Estándar' },
            'movilidad_reducida': { icon: '♿', color: '#10B981', label: 'Movilidad Reducida' },
        };
        return tipos[tipo] || { icon: '🪑', color: '#6B7280', label: tipo };
    };

    return (
        <View className="flex-1 bg-[#38055b]">

            {user?.rol === 'admin'
                ?
                <View className="flex-row justify-between items-center px-5 pt-14 pb-2 bg-[#38055b]">
                    <TouchableOpacity onPress={() => router.back()} className="mr-4">
                        <Text className="text-[#2b9e82] text-base font-semibold">←</Text>
                    </TouchableOpacity>
                    <TextApp className="text-2xl font-bold text-[#2b9e82] flex-1 text-center">
                        Gestión de Mesas
                    </TextApp>
                    <CustomButton
                        textContent="Nueva Mesa"
                        icon="➕"
                        variant="primary"
                        size="sm"
                        onPress={() => router.push('/(admin)/mesas/crear')}
                    />
                </View>
                :
                <></>}

            <ScrollView
                className="flex-1 px-4"
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {loading ? (
                    <View className="flex-1 justify-center items-center py-10">
                        <Text className="text-white">Cargando mesas...</Text>
                    </View>
                ) : mesas.length === 0 ? (
                    <View className="flex-1 justify-center items-center py-10">
                        <Text className="text-white text-center">
                            No hay mesas registradas
                        </Text>
                        <Text className="text-[#9ca3af] text-center mt-2">
                            Presiona "Nueva Mesa" para crear una
                        </Text>
                    </View>
                ) : (
                    <View className="flex-row flex-wrap justify-between py-4">
                        {mesas.map((mesa) => {
                            const tipoInfo = getTipoInfo(mesa.tipo);
                            const isLibre = mesa.estado === 'libre';

                            return (
                                <TouchableOpacity
                                    key={mesa.id}
                                    className={`w-[48%] bg-[#4a1a6e] rounded-xl p-4 mb-4 border-2 ${isLibre ? 'border-[#2b9e82]' : 'border-red-500'
                                        }`}
                                    onPress={() => toggleEstadoMesa(mesa)}  // 👈 Función corregida
                                    activeOpacity={0.7}
                                >
                                    {mesa.foto && (
                                        <Image
                                            source={{ uri: mesa.foto }}
                                            className="w-full h-20 rounded-lg mb-2"
                                            resizeMode="cover"
                                        />
                                    )}

                                    <View className="flex-row justify-between items-center mb-2">
                                        <Text className="text-white text-xl font-bold">
                                            Mesa {mesa.numero}
                                        </Text>
                                        <View
                                            className={`px-2 py-1 rounded-full ${isLibre ? 'bg-[#2b9e82]' : 'bg-red-500'
                                                }`}
                                        >
                                            <Text className="text-white text-xs font-bold">
                                                {isLibre ? 'LIBRE' : 'OCUPADA'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View className="flex-row items-center gap-2">
                                        <Text style={{ color: tipoInfo.color }} className="text-2xl">
                                            {tipoInfo.icon}
                                        </Text>
                                        <Text className="text-[#9ca3af] text-sm">
                                            {tipoInfo.label} • {mesa.capacidad} pers.
                                        </Text>
                                    </View>

                                    <Text className="text-[#9ca3af] text-xs mt-2">
                                        Toca para cambiar estado
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            <ModalComponent />
        </View>
    );
}