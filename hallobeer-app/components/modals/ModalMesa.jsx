import { Modal, View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import QRCode from 'react-native-qrcode-svg';
import { useState } from 'react';
import { formatearHoraArgentina } from '@/utils';

export function ModalMesa({
    visible,
    mesa,
    clienteAsignado,
    onClose,
    onLiberar,
    onOcuparManual,
    onLiberarManual,
    onAsignarCliente,
    onVerListaEspera,
    userRol
}) {
    const [showQR, setShowQR] = useState(false);

    if (!visible || !mesa) return null;

    const isLibre = mesa.estado === 'libre';
    const esAdminOSupervisor = userRol === 'admin' || userRol === 'supervisor';
    const esOcupadaPorCliente = !isLibre && (Boolean(mesa.cliente_asignado_id) || Boolean(clienteAsignado));
    const esOcupadaManualAdmin = !isLibre && !esOcupadaPorCliente;

    // ✅ Usar el QR que ya viene de la base de datos
    const qrData = mesa.codigo_qr || JSON.stringify({
        tipo: 'mesa',
        mesaNumero: mesa.numero,
    });

    const handleCompartirQR = () => {
        console.log('Compartir QR:', qrData);
    };

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/80 justify-center items-center p-4">
                <TouchableOpacity
                    className="absolute inset-0"
                    activeOpacity={1}
                    onPress={onClose}
                />

                <View className="bg-primary-800 rounded-3xl p-5 w-full max-w-md max-h-[90%] border border-primary-500/40 shadow-2xl z-10">
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Header */}
                        <View className="flex-row justify-between items-center mb-5">
                            <View>
                                <Text className="text-white text-4xl font-black">
                                    Mesa {mesa.numero}
                                </Text>
                                <Text className="text-bone-200 text-base font-bold mt-1">
                                    {isLibre ? 'Disponible' : esOcupadaManualAdmin ? 'Ocupada por Admin' : 'Ocupada por Cliente'}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={onClose}
                                className="w-11 h-11 rounded-full bg-primary-700 border border-primary-500/40 items-center justify-center active:bg-white/10"
                            >
                                <FontAwesome6 name="xmark" size={22} color="#ffffff" />
                            </TouchableOpacity>
                        </View>

                        {/* Estado de la mesa */}
                        <View className={`p-4 rounded-2xl mb-4 border ${isLibre ? 'bg-primary-700/60 border-accent-500/40' : 'bg-error/20 border-red-500/40'}`}>
                            <View className="flex-row items-center justify-between mb-2 gap-2">
                                <View className="flex-row items-center flex-1">
                                    <FontAwesome6
                                        name={isLibre ? 'circle-check' : 'circle-xmark'}
                                        size={18}
                                        color={isLibre ? '#8FD943' : '#ef4444'}
                                        style={{ marginRight: 8 }}
                                    />
                                    <Text className={`font-black text-lg ${isLibre ? 'text-accent-500' : 'text-red-400'}`}>
                                        {isLibre ? 'LIBRE' : esOcupadaManualAdmin ? 'OCUPADA (MANUAL)' : 'OCUPADA (CLIENTE)'}
                                    </Text>
                                </View>
                                <Text className="text-bone-100 text-base font-black shrink">
                                    Capacidad: {mesa.capacidad} personas
                                </Text>
                            </View>

                            <View className="flex-row justify-between items-center mt-2 pt-2.5 border-t border-white/10">
                                <Text className="text-bone-200 text-base font-bold capitalize">
                                    Tipo: {mesa.tipo || 'Estándar'}
                                </Text>
                                {!isLibre && mesa.hora_asignacion && (
                                    <Text className="text-bone-200 text-base font-bold">
                                        Asignado: {formatearHoraArgentina(mesa.hora_asignacion)}
                                    </Text>
                                )}
                            </View>
                        </View>

                        {/* Cliente asignado */}
                        {clienteAsignado && (
                            <View className="bg-primary-700/60 border border-primary-500/30 rounded-2xl p-4 mb-4">
                                <View className="flex-row items-center gap-2 mb-3">
                                    <FontAwesome6 name="user-check" size={18} color="#8FD943" />
                                    <Text className="text-white font-black text-lg">Cliente Asignado</Text>
                                </View>
                                <View className="flex-row items-center">
                                    {clienteAsignado.foto_url ? (
                                        <Image
                                            source={{ uri: clienteAsignado.foto_url }}
                                            className="w-16 h-16 rounded-full mr-3.5 border-2 border-secondary-500"
                                        />
                                    ) : (
                                        <View className="w-16 h-16 rounded-full bg-primary-600 mr-3.5 items-center justify-center border border-primary-400/40">
                                            <FontAwesome6 name="user" size={28} color="#9ca3af" />
                                        </View>
                                    )}
                                    <View className="flex-1">
                                        <Text className="text-white font-black text-xl">
                                            {clienteAsignado.nombre} {clienteAsignado.apellido}
                                        </Text>
                                        <Text className="text-bone-200 text-base font-bold mt-0.5">
                                            DNI: {clienteAsignado.dni}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        )}

                        {/* QR Code */}
                        <View className="mb-4">
                            <TouchableOpacity
                                onPress={() => setShowQR(!showQR)}
                                className="flex-row items-center justify-between bg-primary-700/60 p-4 rounded-2xl border border-primary-500/30"
                            >
                                <View className="flex-row items-center">
                                    <FontAwesome6 name="qrcode" size={22} color="#8FD943" />
                                    <Text className="text-white font-black ml-3 text-lg">
                                        {showQR ? 'Ocultar QR' : 'Mostrar QR de la Mesa'}
                                    </Text>
                                </View>
                                <FontAwesome6
                                    name={showQR ? 'chevron-up' : 'chevron-down'}
                                    size={18}
                                    color="#9ca3af"
                                />
                            </TouchableOpacity>

                            {showQR && (
                                <View className="items-center bg-white p-5 rounded-2xl mt-3 shadow-lg">
                                    <QRCode
                                        value={qrData}
                                        size={200}
                                        color="#1a1a2e"
                                        backgroundColor="white"
                                    />
                                    <Text className="text-primary-900 text-base mt-3 text-center font-black">
                                        📱 Escaneá con la cámara del cliente
                                    </Text>
                                    <Text className="text-primary-700 text-sm text-center font-bold mt-0.5">
                                        Mesa {mesa.numero}
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* ACCIONES DE ADMIN / SUPERVISOR */}
                        {esAdminOSupervisor && (
                            <View className="w-full mb-1">
                                {isLibre ? (
                                    <CustomButton
                                        onPress={onOcuparManual}
                                        icon={<FontAwesome6 name="lock" size={20} color="#fff" />}
                                        textContent="Marcar como Ocupada"
                                        variant="primary"
                                        size="lg"
                                        containerClassName="py-4 rounded-2xl"
                                        textClassName="font-black text-lg"
                                    />
                                ) : esOcupadaManualAdmin ? (
                                    <CustomButton
                                        onPress={onLiberarManual}
                                        icon={<FontAwesome6 name="lock-open" size={20} color="#fff" />}
                                        textContent="Desocupar Mesa"
                                        variant="secondary"
                                        size="lg"
                                        containerClassName="py-4 rounded-2xl"
                                        textClassName="font-black text-lg"
                                    />
                                ) : (
                                    <View className="bg-error/20 border border-error/40 p-4 rounded-2xl flex-row items-center">
                                        <FontAwesome6 name="triangle-exclamation" size={22} color="#ef4444" />
                                        <Text className="text-bone-100 text-base font-bold flex-1 ml-3 leading-snug">
                                            Mesa ocupada por un cliente activo. No se puede desocupar manualmente.
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* ACCIONES DE METRE */}
                        {userRol === 'metre' && (
                            <View className="w-full mb-1">
                                {isLibre ? (
                                    <CustomButton
                                        onPress={onVerListaEspera}
                                        icon={<FontAwesome6 name="clock" size={20} color="#fff" />}
                                        textContent="Ver Lista de Espera"
                                        variant="secondary"
                                        size="lg"
                                        containerClassName="py-4 rounded-2xl"
                                        textClassName="font-black text-lg"
                                    />
                                ) : (
                                    <CustomButton
                                        onPress={onLiberar}
                                        icon={<FontAwesome6 name="door-open" size={20} color="#fff" />}
                                        textContent="Vaciar Mesa"
                                        variant="danger"
                                        size="lg"
                                        containerClassName="py-4 rounded-2xl"
                                        textClassName="font-black text-lg"
                                    />
                                )}
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}