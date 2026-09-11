import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { agregarClienteAListaEspera } from '@/services';
import { CustomButton } from './CustomButton';
import { FontAwesome6 } from '@expo/vector-icons';

export function AgregarClienteEsperaModal({ visible, onClose, onAgregado }) {
    const [busqueda, setBusqueda] = useState('');
    const [resultados, setResultados] = useState([]);
    const [loading, setLoading] = useState(false);
    const [comensales, setComensales] = useState('1');

    const buscarClientes = async () => {
        if (busqueda.length < 3) {
            setResultados([]);
            return;
        }
        
        setLoading(true);
        try {
            // ✅ Eliminamos 'email' de la búsqueda porque no existe en la tabla
            const { data, error } = await supabase
                .from('perfiles')
                .select('id, nombre, apellido, dni')
                .or(`nombre.ilike.%${busqueda}%,apellido.ilike.%${busqueda}%,dni.ilike.%${busqueda}%`)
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
    };

    const handleAgregar = async (cliente) => {
        const res = await agregarClienteAListaEspera(cliente.id, parseInt(comensales) || 1);
        if (res.ok) {
            onAgregado?.(cliente);
            onClose();
            // Resetear el estado
            setBusqueda('');
            setResultados([]);
            setComensales('1');
        } else {
            alert(res.error || "Error al agregar a la lista de espera");
        }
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
                    <TextInput
                        className="flex-1 bg-primary-700 rounded-xl px-4 py-3 text-bone-100"
                        placeholder="Buscar por nombre o DNI"
                        placeholderTextColor="#9ca3af"
                        value={busqueda}
                        onChangeText={setBusqueda}
                        onSubmitEditing={buscarClientes}
                    />
                    <TouchableOpacity 
                        onPress={buscarClientes}
                        className="bg-accent-500 px-4 rounded-xl justify-center"
                    >
                        <FontAwesome6 name="search" size={18} color="#1a1a2e" />
                    </TouchableOpacity>
                </View>

                {/* Comensales */}
                <View className="mb-4">
                    <Text className="text-bone-100 text-sm mb-1">Comensales:</Text>
                    <TextInput
                        className="bg-primary-700 rounded-xl px-4 py-3 text-bone-100"
                        value={comensales}
                        onChangeText={setComensales}
                        keyboardType="numeric"
                        placeholder="1"
                        placeholderTextColor="#9ca3af"
                    />
                </View>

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
                                <FontAwesome6 name="plus-circle" size={24} color="#2b9e82" />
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
        </View>
    );
}