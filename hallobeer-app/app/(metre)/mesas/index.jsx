import { useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { TextApp, CustomButton, useModal } from '@/components';
import { mesaService } from '@/services';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/hooks';
import { FontAwesome6 } from '@expo/vector-icons';

export default function MesasAdminScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showAlert, ModalComponent } = useModal();
    const [mesas, setMesas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            cargarMesas();
        }, [])
    );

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

    const toggleEstadoMesa = async (mesa) => {
        try {
            const nuevoEstado = mesa.estado === 'libre' ? 'ocupada' : 'libre';

            const result = await mesaService.cambiarEstado(mesa.id, nuevoEstado);

            if (!result.ok) {
                showAlert('Error', result.error);
                return;
            }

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
            'vip': { icon: <FontAwesome6 name="star" size={20} color="#F59E0B" />, color: '#F59E0B', label: 'VIP' },
            'estandar': { icon: <FontAwesome6 name="chair" size={20} color="#3B82F6" />, color: '#3B82F6', label: 'Estándar' },
            'movilidad_reducida': { icon: <FontAwesome6 name="wheelchair" size={20} color="#10B981" />, color: '#10B981', label: 'Movilidad Reducida' },
        };
        return tipos[tipo] || { icon: <FontAwesome6 name="chair" size={20} color="#6B7280" />, color: '#6B7280', label: tipo };
    };

    const esAdminOSupervisor = user?.rol === 'admin' || user?.rol === 'supervisor';

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row justify-between items-center px-5 pt-12 pb-3 bg-primary-800 border-b border-primary-500/20">
                <TouchableOpacity onPress={() => router.back()} className="mr-3">
                    <TextApp className="text-secondary-400 text-lg font-bold">←</TextApp>
                </TouchableOpacity>
                <TextApp className="text-xl font-bold text-primary-100 flex-1 text-center">
                    Gestión de Mesas
                </TextApp>
                {esAdminOSupervisor && (
                    <CustomButton
                        textContent="Nueva Mesa"
                        icon={<FontAwesome6 name="plus" size={14} color="white" />}
                        variant="primary"
                        size="sm"
                        onPress={() => router.push('/(metre)/mesas/crear')}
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
                        <TextApp className="text-primary-300 text-center mt-2">
                            Presioná "Nueva Mesa" para crear una
                        </TextApp>
                    </View>
                ) : (
                    <View className="flex-row flex-wrap justify-between py-4">
                        {mesas.map((mesa) => {
                            const tipoInfo = getTipoInfo(mesa.tipo);
                            const isLibre = mesa.estado === 'libre';

                            return (
                                <TouchableOpacity
                                    key={mesa.id}
                                    className={`w-[48%] bg-primary-700/80 rounded-xl p-4 mb-4 border-2 ${
                                        isLibre ? 'border-primary-400' : 'border-error'
                                    }`}
                                    onPress={() => toggleEstadoMesa(mesa)}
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
                                            className={`px-2 py-1 rounded-full ${
                                                isLibre ? 'bg-primary-500' : 'bg-error'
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
                                        <TextApp className="text-primary-300 text-xs">
                                            {tipoInfo.label} • {mesa.capacidad} p.
                                        </TextApp>
                                    </View>

                                    <TextApp className="text-primary-300/70 text-[10px] mt-2 text-center">
                                        Tocá para cambiar estado
                                    </TextApp>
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