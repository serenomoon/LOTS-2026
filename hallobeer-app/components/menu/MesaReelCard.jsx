import { View, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { memo } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { getTipoMesaInfo } from '@/constants';
import {
    CARD_HEIGHT,
    CARD_GAP,
    SCREEN_WIDTH_CONST,
} from '@/constants/menuConstants';

function MesaReelCardComponent({
    mesa,
    clienteAsignado,
    onOpenModal,
    onEliminarMesa,
    esAdminOSupervisor = false,
    rol = 'metre',
}) {
    if (!mesa) return null;

    const isLibre = mesa.estado === 'libre';
    const tipoInfo = getTipoMesaInfo(mesa.tipo);

    const handlePressCard = () => {
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) { }
        onOpenModal(mesa);
    };

    const handleLongPressCard = () => {
        if (esAdminOSupervisor && rol === 'admin' && onEliminarMesa) {
            try {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            } catch (e) { }
            onEliminarMesa(mesa, esAdminOSupervisor);
        }
    };

    return (
        <View style={{ height: CARD_HEIGHT, marginBottom: CARD_GAP }} className="px-3">
            <View className="relative w-full h-full rounded-3xl overflow-hidden bg-primary-900 shadow-2xl">
                {/* Imagen o Fondo Ilustrado */}
                <TouchableOpacity
                    activeOpacity={0.95}
                    onPress={handlePressCard}
                    onLongPress={handleLongPressCard}
                    delayLongPress={600}
                    className="absolute inset-0"
                >
                    {mesa.foto ? (
                        <Image
                            source={{ uri: mesa.foto }}
                            style={{ width: '100%', height: '100%' }}
                            contentFit="cover"
                            cachePolicy="disk"
                            transition={0}
                        />
                    ) : (
                        <View className="flex-1 items-center justify-center bg-primary-800 p-6">
                            <View className="w-28 h-28 rounded-full bg-primary-700/60 items-center justify-center border-2 border-primary-500/30 mb-4 shadow-xl">
                                <FontAwesome6
                                    name={tipoInfo.icon || 'chair'}
                                    size={54}
                                    color={tipoInfo.color || '#8FD943'}
                                />
                            </View>
                            <TextApp className="text-bone-200 text-lg font-bold text-center capitalize">
                                Mesa {tipoInfo.label || mesa.tipo || 'Estándar'}
                            </TextApp>
                        </View>
                    )}

                    {/* Sombra sutil general */}
                    <View className="absolute inset-0 bg-black/15" pointerEvents="none" />
                </TouchableOpacity>

                {/* HEADER SUPERIOR: Badges de Estado, Tipo y Número de Mesa */}
                <View className="absolute top-4 left-4 right-4 flex-row justify-between items-center z-20" pointerEvents="box-none">
                    <View className="flex-row items-center gap-2">
                        {/* Badge de Estado */}
                        <View
                            className={`px-3.5 py-1.5 rounded-full flex-row items-center shadow-md border ${isLibre
                                    ? 'bg-accent-500 border-accent-400'
                                    : 'bg-error border-red-400'
                                }`}
                        >
                            <FontAwesome6
                                name={isLibre ? 'circle-check' : 'user-group'}
                                size={13}
                                color={isLibre ? '#280C36' : '#ffffff'}
                                style={{ marginRight: 6 }}
                            />
                            <TextApp
                                className={`text-sm font-bold ${isLibre ? 'text-primary-900' : 'text-white'
                                    }`}
                            >
                                {isLibre ? 'Libre' : 'Ocupada'}
                            </TextApp>
                        </View>

                        {/* Badge Tipo de Mesa */}
                        {mesa.tipo && (
                            <View className="bg-primary-900/90 px-3.5 py-1.5 rounded-full border border-white/20 flex-row items-center">
                                <FontAwesome6
                                    name={tipoInfo.icon || 'chair'}
                                    size={13}
                                    color="#8FD943"
                                    style={{ marginRight: 6 }}
                                />
                                <TextApp className="text-white text-sm font-bold capitalize">
                                    {tipoInfo.label || mesa.tipo}
                                </TextApp>
                            </View>
                        )}
                    </View>

                    {/* Número de Mesa */}
                    <View className="bg-black/75 px-4 py-1.5 rounded-full border border-accent-500/60 shadow-lg">
                        <TextApp className="text-accent-500 text-base font-black">
                            #{mesa.numero}
                        </TextApp>
                    </View>
                </View>

                {/* CONTENIDO INFERIOR TRANSPARENTE CON LECTURA NÍTIDA */}
                <View className="absolute bottom-0 left-0 right-0 p-5 pb-4 z-10 bg-black/30">
                    <TouchableOpacity onPress={handlePressCard} activeOpacity={0.85}>
                        <TextApp
                            className="text-3xl font-black text-white mb-1 leading-9"
                            style={{
                                textShadowColor: 'rgba(0, 0, 0, 0.9)',
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 4,
                            }}
                        >
                            Mesa {mesa.numero}
                        </TextApp>

                        {/* Detalle de Capacidad / Comensales */}
                        <View className="flex-row items-center mb-3">
                            <FontAwesome6 name="users" size={14} color="#8FD943" style={{ marginRight: 8 }} />
                            <TextApp
                                className="text-bone-200 text-sm font-semibold"
                                style={{
                                    textShadowColor: 'rgba(0, 0, 0, 0.9)',
                                    textShadowOffset: { width: 0, height: 1 },
                                    textShadowRadius: 3,
                                }}
                            >
                                Capacidad: {mesa.capacidad || 4} personas
                            </TextApp>
                        </View>

                        {/* Cliente asignado (si está ocupada) */}
                        {!isLibre && clienteAsignado && (
                            <View className="bg-white/10 backdrop-blur px-3.5 py-2.5 rounded-2xl border border-white/20 flex-row items-center mb-3">
                                <FontAwesome6 name="user-check" size={16} color="#8FD943" style={{ marginRight: 10 }} />
                                <View className="flex-1">
                                    <TextApp className="text-bone-300 text-xs font-semibold uppercase tracking-wider">
                                        Cliente Asignado
                                    </TextApp>
                                    <TextApp className="text-white text-sm font-bold" numberOfLines={1}>
                                        {clienteAsignado.nombre || 'Cliente'}
                                    </TextApp>
                                </View>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* Botón de Acción Principal */}
                    <View className="pt-1">
                        {isLibre ? (
                            <CustomButton
                                textContent="Asignar Cliente"
                                variant="primary"
                                size="md"
                                icon={<FontAwesome6 name="user-plus" size={16} color="#280C36" />}
                                onPress={handlePressCard}
                                containerClassName="w-full py-3 rounded-2xl"
                                textClassName="font-black text-sm"
                            />
                        ) : (
                            <CustomButton
                                textContent="Gestionar Mesa"
                                variant="purple"
                                size="md"
                                icon={<FontAwesome6 name="sliders" size={16} color="#ffffff" />}
                                onPress={handlePressCard}
                                containerClassName="w-full py-3 rounded-2xl border border-primary-400/60"
                                textClassName="font-extrabold text-sm text-bone-100"
                            />
                        )}
                    </View>
                </View>
            </View>
        </View>
    );
}

export const MesaReelCard = memo(MesaReelCardComponent);
