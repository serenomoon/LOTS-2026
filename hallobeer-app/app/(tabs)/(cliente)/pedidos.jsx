import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { TextApp } from '../../../components/text';
import { useCart } from '../../../hooks/useCart';
import { useAuth } from '../../../hooks/useAuth';
import { crearPedido } from '../../../services/orderService';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../../../components/CustomButton';
import { QrScannerModal } from '../../../components';

export default function PedidosScreen() {
    const router = useRouter();
    const { cartItems, removeFromCart, total, tiempoEstimadoTotal, clearCart, mesaId, updateMesaId } = useCart();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);

    const handleConfirm = async () => {
        if (cartItems.length === 0) return;
        if (!mesaId) {
            setShowQrModal(true);
            return;
        }
        await placeOrder(mesaId);
    };

    const placeOrder = async (idMesa) => {
        setLoading(true);
        const result = await crearPedido({
            userId: user?.id,
            mesaId: idMesa,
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

    const handleScanMesa = (data) => {
        if (data) {
            updateMesaId(data);
            // Mostrar una alerta y no enviar directamente, para que el usuario confirme que es la mesa correcta
            Alert.alert("Mesa escaneada", "Mesa asignada correctamente. Confirma tu pedido.");
        }
    };

    const renderItem = ({ item }) => (
        <View className="flex-row justify-between items-center bg-primary-700 p-4 rounded-xl mb-3 border border-secondary-500">
            <View className="flex-1">
                <TextApp className="text-lg font-bold text-white">{item.nombre}</TextApp>
                <TextApp className="text-secondary-500">${item.precio} x {item.cantidad}</TextApp>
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
                    <Ionicons name="arrow-back" size={28} color="#1FA372" />
                </TouchableOpacity>
                <TextApp className="text-3xl font-bold text-secondary-500">Mi Pedido</TextApp>
            </View>

            {cartItems.length === 0 ? (
                <View className="flex-1 justify-center items-center">
                    <Ionicons name="cart-outline" size={80} color="#9ca3af" />
                    <TextApp className="text-white text-lg mt-4">Tu pedido está vacío</TextApp>
                    <TouchableOpacity className="mt-6" onPress={() => router.back()}>
                        <TextApp className="text-secondary-500 font-bold text-lg">Volver al menú</TextApp>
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
                    
                    <View className="border-t border-secondary-500 pt-4 mb-6">
                        <View className="flex-row justify-between items-center mb-2">
                            <TextApp className="text-white text-lg">Tiempo estimado:</TextApp>
                            <TextApp className="text-white font-bold">{tiempoEstimadoTotal} min</TextApp>
                        </View>
                        <View className="flex-row justify-between items-center mb-6">
                            <TextApp className="text-white text-xl font-bold">Total:</TextApp>
                            <TextApp className="text-secondary-500 text-3xl font-bold">${total.toFixed(2)}</TextApp>
                        </View>

                        {/* Add a button to manually trigger scan if they want to change table */}
                        {mesaId && (
                            <View className="mb-4">
                                <TextApp className="text-center text-gray-300 mb-2">Mesa asignada: {mesaId.slice(0,8)}...</TextApp>
                                <CustomButton
                                    textContent="Cambiar Mesa (Escanear)"
                                    variant="outline"
                                    size="sm"
                                    onPress={() => setShowQrModal(true)}
                                />
                            </View>
                        )}

                        <CustomButton
                            textContent={mesaId ? "Confirmar Pedido" : "Escanear Mesa para Pedir"}
                            onPress={handleConfirm}
                            loading={loading}
                        />
                    </View>
                </>
            )}

            <QrScannerModal
                visible={showQrModal}
                onClose={() => setShowQrModal(false)}
                onScan={handleScanMesa}
            />
        </View>
    );
}
