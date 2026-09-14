// components/ModalMesa.jsx
import { View, Text, Image, TouchableOpacity } from 'react-native';

import { ScrollView, Share } from 'react-native';

import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import QRCode from 'react-native-qrcode-svg';
import { useState } from 'react';

export function ModalMesa({
    visible,
    mesa,
    clienteAsignado,
    onClose,
    onLiberar,
    onAsignarCliente,
    onVerListaEspera,
    userRol
}) {
    const [showQR, setShowQR] = useState(false);

    if (!visible || !mesa) return null;

    const isLibre = mesa.estado === 'libre';

    // Generar URL para el QR
    // Esta URL llevará al cliente al menú con los parámetros de mesa y cliente
    const qrData = JSON.stringify({
        mesaId: mesa.id,
        mesaNumero: mesa.numero,
        clienteId: clienteAsignado?.id || '',
        clienteNombre: clienteAsignado?.nombre || '',
        clienteApellido: clienteAsignado?.apellido || '',
        timestamp: Date.now()
    });

    // O puedes usar una URL directa
    const qrUrl = `miApp://menu?mesa=${mesa.numero}&cliente=${clienteAsignado?.id || ''}`;

    const handleCompartirQR = () => {
        // Compartir el QR como imagen o texto
        console.log('Compartir QR:', qrData);
        // Implementar lógica de compartir
    };
    console.log(userRol);

    return (
        <View className="flex-1 bg-black/70 justify-center items-center p-4 absolute w-screen h-screen">
            <View className="bg-primary-800 rounded-2xl p-5 w-full max-h-[90%]">
                {/* Header */}
                <View className="flex-row justify-between items-center mb-4">
                    <View>
                        <Text className="text-bone-100 text-xl font-bold">
                            Mesa {mesa.numero}
                        </Text>
                        <Text className="text-primary-300 text-xs">
                            {isLibre ? 'Disponible' : 'Ocupada'}
                        </Text>
                    </View>
                    <TouchableOpacity onPress={onClose}>
                        <FontAwesome6 name="times" size={24} color="#9ca3af" />
                    </TouchableOpacity>
                </View>

                {/* Estado de la mesa */}
                <View className={`p-3 rounded-xl mb-4 ${isLibre ? 'bg-primary-600/50' : 'bg-error/20'}`}>
                    <View className="flex-row items-center justify-between">
                        <Text className="text-bone-100 font-bold">
                            {isLibre ? '🟢 LIBRE' : '🔴 OCUPADA'}
                        </Text>
                        <Text className="text-primary-300 text-sm">
                            Capacidad: {mesa.capacidad} personas
                        </Text>
                    </View>
                    <Text className="text-primary-300 text-xs mt-1">
                        Tipo: {mesa.tipo || 'Estándar'}
                    </Text>
                    {!isLibre && mesa.hora_asignacion && (
                        <Text className="text-primary-300 text-xs mt-1">
                            Asignado: {new Date(mesa.hora_asignacion).toLocaleTimeString()}
                        </Text>
                    )}
                </View>

                {/* Cliente asignado - solo si hay cliente */}
                {clienteAsignado ? (
                    <View className="bg-primary-700/50 rounded-xl p-4 mb-4">
                        <Text className="text-bone-100 font-bold mb-2">👤 Cliente Asignado</Text>
                        <View className="flex-row items-center">
                            {clienteAsignado.foto_url ? (
                                <Image
                                    source={{ uri: clienteAsignado.foto_url }}
                                    className="w-14 h-14 rounded-full mr-3 border-2 border-secondary-500"
                                />
                            ) : (
                                <View className="w-14 h-14 rounded-full bg-primary-600 mr-3 items-center justify-center">
                                    <FontAwesome6 name="user" size={24} color="#9ca3af" />
                                </View>
                            )}
                            <View className="flex-1">
                                <Text className="text-bone-100 font-bold">
                                    {clienteAsignado.nombre} {clienteAsignado.apellido}
                                </Text>
                                <Text className="text-primary-300 text-xs">
                                    DNI: {clienteAsignado.dni}
                                </Text>
                                {/* <Text className="text-primary-300 text-xs">
                                    Comensales: {mesa.comensales_asignados || 1}
                                </Text> */}
                            </View>
                        </View>
                    </View>
                ) : (
                    !isLibre && (
                        <View className="bg-primary-700/50 rounded-xl p-4 mb-4">
                            <Text className="text-bone-100 text-center">
                                ⚠️ Mesa ocupada sin cliente asignado
                            </Text>
                        </View>
                    )
                )}

                {/* QR Code - Solo si la mesa está ocupada y tiene cliente */}
                {!isLibre && clienteAsignado && (
                    <View className="mb-4">
                        <TouchableOpacity
                            onPress={() => setShowQR(!showQR)}
                            className="flex-row items-center justify-between bg-primary-700/50 p-3 rounded-xl"
                        >
                            <View className="flex-row items-center">
                                <FontAwesome6 name="qrcode" size={20} color="#2b9e82" />
                                <Text className="text-bone-100 font-bold ml-2">
                                    {showQR ? 'Ocultar QR' : 'Mostrar QR del Cliente'}
                                </Text>
                            </View>
                            <FontAwesome6
                                name={showQR ? 'chevron-up' : 'chevron-down'}
                                size={16}
                                color="#9ca3af"
                            />
                        </TouchableOpacity>

                        {showQR &&(
                            <View className="items-center bg-white p-4 rounded-xl mt-2">
                                <QRCode
                                    value={qrData}
                                    size={200}
                                    color="#1a1a2e"
                                    backgroundColor="white"
                                />
                                <Text className="text-primary-800 text-xs mt-2 text-center">
                                    📱 Escanea con la cámara del cliente
                                </Text>
                                <Text className="text-primary-600 text-xs text-center">
                                    Mesa {mesa.numero} • {clienteAsignado.nombre} {clienteAsignado.apellido}
                                </Text>
                                <TouchableOpacity
                                    onPress={handleCompartirQR}
                                    className="mt-2 bg-secondary-500 px-4 py-2 rounded-full"
                                >
                                    <Text className="text-white text-xs font-bold">
                                        Compartir QR
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                )}

                {/* ACCIONES */}
                {userRol == 'metre' ? (
                    <View className="w-full">
                        {isLibre ? (
                            // Mesa libre
                            <>
                                <CustomButton
                                    onPress={onAsignarCliente}
                                    icon={<FontAwesome6 name="user-plus" size={18} color="#fff" />}
                                    textContent="Asignar Cliente"
                                    variant="primary"
                                    size="md"
                                    containerClassName="mb-2"
                                />
                                <CustomButton
                                    onPress={onVerListaEspera}
                                    icon={<FontAwesome6 name="clock" size={18} color="#fff" />}
                                    textContent="Ver Lista de Espera"
                                    variant="secondary"
                                    size="md"
                                />
                            </>
                        ) : (
                            // Mesa ocupada
                            <CustomButton
                                onPress={onLiberar}
                                icon={<FontAwesome6 name="door-open" size={18} color="#fff" />}
                                textContent="Vaciar Mesa"
                                variant="danger"
                                size="md"
                                containerClassName="mb-2"
                            />
                        )}
                    </View>
                ) : (
                    <></>
                )}

                {/* Botón cerrar */}
                <CustomButton
                    onPress={onClose}
                    textContent="Cerrar"
                    variant="ghost"
                    size="sm"
                    containerClassName="mt-3"
                />
            </View>
        </View>
    );
}