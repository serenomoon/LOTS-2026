import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { TextApp } from '../../../components/text';
import { useCart } from '../../../hooks/useCart';
import { useAuth } from '../../../hooks/useAuth';
import { crearPedido } from '../../../services/orderService';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../../../components/CustomButton';

export default function PedidosScreen() {
    const router = useRouter();
    const { cartItems, removeFromCart, total, tiempoEstimadoTotal, clearCart } = useCart();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleConfirm = async () => {
        if (cartItems.length === 0) return;
        
        setLoading(true);
        const result = await crearPedido({
            userId: user?.id,
            cartItems: cartItems,
            total: total,
            tiempoEstimado: tiempoEstimadoTotal
        });
        
        setLoading(false);

        if (result.success) {
            Alert.alert("¡Éxito!", "Tu pedido ha sido enviado.", [
                {
                    text: "OK", onPress: () => {
                        clearCart();
                        router.back();
                    }
                }
            ]);
        } else {
            Alert.alert("Error", "No se pudo crear el pedido: " + result.error);
        }
    };

    const renderItem = ({ item }) => (
        <View className="flex-row justify-between items-center bg-[#38055b] p-4 rounded-xl mb-3 border border-[#2b9e82]">
            <View className="flex-1">
                <TextApp className="text-lg font-bold text-white">{item.nombre}</TextApp>
                <TextApp className="text-[#2b9e82]">${item.precio} x {item.cantidad}</TextApp>
            </View>
            <View className="flex-row items-center">
                <TextApp className="text-xl font-bold text-white mr-4">${(item.precio * item.cantidad).toFixed(2)}</TextApp>
                <TouchableOpacity onPress={() => removeFromCart(item.id)} className="p-2 bg-red-500 rounded-full">
                    <Ionicons name="trash" size={20} color="white" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-primary-600 px-4 pt-10">
            <View className="flex-row items-center mb-6 mt-4">
                <TouchableOpacity onPress={() => router.back()} className="mr-4">
                    <Ionicons name="arrow-back" size={28} color="#2b9e82" />
                </TouchableOpacity>
                <TextApp className="text-3xl font-bold text-[#2b9e82]">Mi Pedido</TextApp>
            </View>

            {cartItems.length === 0 ? (
                <View className="flex-1 justify-center items-center">
                    <Ionicons name="cart-outline" size={80} color="#9ca3af" />
                    <TextApp className="text-white text-lg mt-4">Tu pedido está vacío</TextApp>
                    <TouchableOpacity className="mt-6" onPress={() => router.back()}>
                        <TextApp className="text-[#2b9e82] font-bold text-lg">Volver al menú</TextApp>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <FlatList
                        data={cartItems}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        contentContainerStyle={{ paddingBottom: 20 }}
                    />
                    
                    <View className="border-t border-[#2b9e82] pt-4 mb-6">
                        <View className="flex-row justify-between items-center mb-2">
                            <TextApp className="text-white text-lg">Tiempo estimado:</TextApp>
                            <TextApp className="text-white font-bold">{tiempoEstimadoTotal} min</TextApp>
                        </View>
                        <View className="flex-row justify-between items-center mb-6">
                            <TextApp className="text-white text-xl font-bold">Total:</TextApp>
                            <TextApp className="text-[#2b9e82] text-3xl font-bold">${total.toFixed(2)}</TextApp>
                        </View>

                        <CustomButton
                            textContent="Confirmar Pedido"
                            onPress={handleConfirm}
                            loading={loading}
                        />
                    </View>
                </>
            )}
        </View>
    );
}
