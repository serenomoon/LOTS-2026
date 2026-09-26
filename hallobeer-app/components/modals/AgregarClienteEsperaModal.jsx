import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { agregarClienteAListaEspera } from '@/services';
import { CustomButton } from '../ui/CustomButton';
import { FontAwesome6 } from '@expo/vector-icons';
import { useModal } from '@/components/modals/modal';


export function AgregarClienteEsperaModal({ visible, onClose, onAgregado }) {
    const [busqueda, setBusqueda] = useState('');
    const [resultados, setResultados] = useState([]);
    const [loading, setLoading] = useState(false);
    const [comensales, setComensales] = useState('1');
    const { showAlert, ModalComponent } = useModal();

    // ✅ Función de búsqueda
    const buscarClientes = useCallback(async (texto) => {
        if (!texto || texto.length < 3) {
            setResultados([]);
            return;
        }

        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('perfiles')
                .select('id, nombre, apellido, dni')
                .or(`nombre.ilike.%${texto}%,apellido.ilike.%${texto}%,dni.ilike.%${texto}%`)
                .eq('rol', 'cliente')
                .neq('estado', 'rechazado')
                .limit(20);

            if (error) throw error;
            setResultados(data || []);
        } catch (error) {
            console.error('Error buscando clientes:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // ✅ Debounce: espera 400ms después de que el usuario deja de escribir
    useEffect(() => {
        const timer = setTimeout(() => {
            buscarClientes(busqueda);
        }, 400);

        return () => clearTimeout(timer);
    }, [busqueda, buscarClientes]);

    // ✅ Resetear al cerrar
    useEffect(() => {
        if (!visible) {
            setBusqueda('');
            setResultados([]);
            setComensales('1');
        }
    }, [visible]);

    const handleAgregar = async (cliente) => {
        const res = await agregarClienteAListaEspera(cliente.id, parseInt(comensales) || 1);
        if (res.ok) {
            onAgregado?.(cliente);
            onClose();
            setBusqueda('');
            setResultados([]);
            setComensales('1');
        } else {
            showAlert("Atención", res.error || "Error al agregar a la lista de espera");
        }
    };

    // ✅ Limpiar búsqueda
    const handleLimpiar = () => {
        setBusqueda('');
        setResultados([]);
    };

    if (!visible) return null;

    return (
        <View className="flex-1 bg-black/50 justify-center items-center p-4 absolute w-screen h-screen">
            <View className="bg-primary-800 rounded-2xl p-4 w-full max-h-[80%]">
                <Text className="text-bone-100 text-xl font-bold mb-4">
                    Agregar a Lista de Espera
                </Text>

                {/* Buscador */}
                <View className="flex-row gap-2 mb-4">
                    <View className="flex-1 bg-primary-700 rounded-xl flex-row items-center px-4">
                        <FontAwesome6 name="magnifying-glass" size={16} color="#9ca3af" />
                        <TextInput
                            className="flex-1 py-3 px-3 text-bone-100"
                            placeholder="Buscar por nombre o DNI"
                            placeholderTextColor="#9ca3af"
                            value={busqueda}
                            onChangeText={setBusqueda}
                            onSubmitEditing={() => buscarClientes(busqueda)}
                            autoCorrect={false}
                            autoCapitalize="none"
                        />
                        {busqueda.length > 0 && (
                            <TouchableOpacity onPress={handleLimpiar}>
                                <FontAwesome6 name="xmark" size={16} color="#9ca3af" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Botón manual por si el usuario quiere forzar la búsqueda */}
                    <TouchableOpacity
                        onPress={() => buscarClientes(busqueda)}
                        className="bg-accent-500 px-4 rounded-xl justify-center"
                    >
                        <FontAwesome6 name="magnifying-glass" size={18} color="#1a1a2e" />
                    </TouchableOpacity>
                </View>

                {/* Comensales */}
                {/* <View className="mb-4">
                    <Text className="text-bone-100 text-sm mb-1">Comensales:</Text>
                    <TextInput
                        className="bg-primary-700 rounded-xl px-4 py-3 text-bone-100"
                        value={comensales}
                        onChangeText={setComensales}
                        keyboardType="numeric"
                        placeholder="1"
                        placeholderTextColor="#9ca3af"
                    />
                </View> */}

                {/* Resultados */}
                {loading ? (
                    <View className="py-8 items-center">
                        <ActivityIndicator size="large" color="#f59e0b" />
                        <Text className="text-primary-300 text-xs mt-2">Buscando clientes...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={resultados}
                        keyExtractor={(item) => item.id}
                        keyboardShouldPersistTaps="handled"
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => handleAgregar(item)}
                                className="bg-primary-700/50 p-3 rounded-xl mb-2 flex-row justify-between items-center"
                            >
                                <View>
                                    <Text className="text-bone-100 font-bold">
                                        {item.nombre} {item.apellido}
                                    </Text>
                                    <Text className="text-primary-300 text-xs">
                                        DNI: {item.dni}
                                    </Text>
                                </View>
                                <FontAwesome6 name="circle-plus" size={24} color="#2b9e82" />
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={() => (
                            <Text className="text-primary-300 text-center py-4">
                                {busqueda.length >= 3
                                    ? 'No se encontraron clientes'
                                    : 'Escribe al menos 3 caracteres para buscar'}
                            </Text>
                        )}
                    />
                )}

                <CustomButton
                    onPress={() => {
                        onClose();
                        setBusqueda('');
                        setResultados([]);
                        setComensales('1');
                    }}
                    textContent="Cancelar"
                    variant="ghost"
                    size="md"
                    containerClassName="mt-4"
                />
            </View>
            <ModalComponent />
        </View>
    );
}