// components/ModalMesa.jsx
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from './CustomButton';

export function ModalMesa({
    visible,
    mesa,
    clienteAsignado,
    onClose,
    onLiberar,
    onAsignarCliente,
    onVerListaEspera
}) {
    if (!visible || !mesa) return null;

    // ✅ Verificar que el estado sea 'libre'
    const isLibre = mesa.estado === 'libre';

    return (
        <View className="flex-1 bg-black/70 justify-center items-center p-4 absolute w-screen h-screen">
            <View className="bg-primary-800 rounded-2xl p-5 w-full max-h-[85%]">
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
                                <Text className="text-primary-300 text-xs">
                                    Comensales: {mesa.comensales_asignados || 1}
                                </Text>
                            </View>
                        </View>
                    </View>
                ) : (
                    // ✅ Si no hay cliente pero la mesa está ocupada, mostrar mensaje
                    !isLibre && (
                        <View className="bg-primary-700/50 rounded-xl p-4 mb-4">
                            <Text className="text-bone-100 text-center">
                                ⚠️ Mesa ocupada sin cliente asignado
                            </Text>
                        </View>
                    )
                )}

                {/* ✅ ACCIONES - Siempre mostrar el botón correcto */}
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