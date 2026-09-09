import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { getProducts } from '@/services/productService';
import { TextApp } from '@/components/text';
import { useCart } from '@/hooks/useCart';
import { Ionicons } from '@expo/vector-icons';

export default function MenuScreen() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart, cartItems, total, clearCart, mesaId: savedMesaId, mesaNumero: savedMesaNumero, updateMesaId } = useCart();
    
    const params = useLocalSearchParams();
    const mesaId = params.mesaId || params.mesa || savedMesaId;
    const mesaNumero = params.mesaNumero || params.mesa || savedMesaNumero;
    const clienteId = params.clienteId;

    useEffect(() => {
        fetchProducts();

        if (params.mesaId || params.mesaNumero || params.mesa) {
            const paramsMesaId = params.mesaId || params.mesa || null;
            const paramsMesaNumero = params.mesaNumero || params.mesa || null;

            if (paramsMesaId && (savedMesaId !== paramsMesaId || savedMesaNumero !== paramsMesaNumero)) {
                updateMesaId(paramsMesaId, paramsMesaNumero);
            }
        }
    }, [params.mesaId, params.mesaNumero, params.mesa, savedMesaId, savedMesaNumero]);

    const fetchProducts = async () => {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
        setLoading(false);
    };

    const renderItem = ({ item }) => (
        <View className="bg-primary-700 p-4 rounded-xl mb-4 border border-secondary-500">
            {item.imagenes && item.imagenes.length > 0 && (
                <Image 
                    source={{ uri: item.imagenes[0] }} 
                    className="w-full h-40 rounded-lg mb-3"
                    resizeMode="cover"
                />
            )}
            <TextApp className="text-xl font-bold text-secondary-500 mb-1">{item.nombre}</TextApp>
            <TextApp className="text-gray-300 text-sm mb-3">{item.descripcion}</TextApp>
            
            <View className="flex-row justify-between items-center mt-2">
                <TextApp className="text-lg font-bold text-white">${item.precio}</TextApp>
                <TouchableOpacity 
                    className="bg-secondary-500 px-4 py-2 rounded-full flex-row items-center"
                    onPress={() => addToCart(item)}
                >
                    <Ionicons name="add" size={20} color="white" />
                    <TextApp className="text-white ml-1 font-bold">Agregar</TextApp>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-primary-600 px-4 pt-10">
            {/* Header con información de la mesa */}
            <View className="flex-row justify-between items-center mb-2 mt-4">
                <TextApp className="text-3xl font-bold text-secondary-500">Menú</TextApp>
                {mesaNumero && (
                    <View className="bg-secondary-500/20 px-4 py-2 rounded-full">
                        <TextApp className="text-secondary-500 font-bold">
                            Mesa {mesaNumero}
                        </TextApp>
                    </View>
                )}
            </View>
            
            {mesaNumero && (
                <TextApp className="text-primary-300 text-xs mb-4">
                    📱 Escanea el QR de tu mesa para hacer pedidos
                </TextApp>
            )}

            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#1FA372" />
                </View>
            ) : (
                <FlatList
                    data={products}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    ListEmptyComponent={
                        <TextApp className="text-white text-center mt-10">No hay productos disponibles.</TextApp>
                    }
                />
            )}

            {cartItems.length > 0 && (
                <View className="absolute bottom-5 left-4 right-4">
                    <TouchableOpacity 
                        className="bg-secondary-500 p-4 rounded-full flex-row justify-between items-center shadow-lg"
                        onPress={() => router.push({
                            pathname: '/(cliente)/cliente_home/pedidos',
                            params: { mesaId, mesaNumero, clienteId }
                        })}
                    >
                        <View className="flex-row items-center">
                            <Ionicons name="cart" size={24} color="white" />
                            <TextApp className="text-white font-bold ml-2 text-lg">
                                Ver Pedido ({cartItems.reduce((acc, i) => acc + i.cantidad, 0)})
                            </TextApp>
                        </View>
                        <TextApp className="text-white font-bold text-lg">${total.toFixed(2)}</TextApp>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}