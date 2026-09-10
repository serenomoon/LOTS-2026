import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { TextApp } from '@/components/text';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { crearPedido } from '@/services/orderService';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '@/components/CustomButton';
import { QrScannerModal } from '@/components';
import { mesaService } from '@/services/mesaService';

export default function PedidosScreen() {
    const router = useRouter();
    const { 
        cartItems, 
        removeFromCart, 
        total, 
        tiempoEstimadoTotal, 
        clearCart,
        clearMesa,
        mesaId, 
        mesaNumero,
        updateMesaId 
    } = useCart();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);
    const [liberandoMesa, setLiberandoMesa] = useState(false);

    const handleConfirm = async () => {
        if (cartItems.length === 0) return;
        if (!mesaId) {
            setShowQrModal(true);
            return;
        }
        await placeOrder(mesaId, mesaNumero);
    };

    const placeOrder = async (idMesa, numMesa) => {
        setLoading(true);
        const result = await crearPedido({
            userId: user?.id,
            mesaId: idMesa,
            mesaNumero: numMesa || '?',
            cartItems: cartItems,
            total: total,
            tiempoEstimado: tiempoEstimadoTotal
        });
        
        setLoading(false);

        if (result.success) {
            Alert.alert(
                "¡Pedido Enviado!",
                `Tu pedido para la Mesa #${numMesa || '?'} ha sido enviado a la cocina.`,
                [
                    {
                        text: "OK", 
                        onPress: () => {
                            clearCart();
                            router.back();
                        }
                    }
                ]
            );
        } else {
            Alert.alert("Error", "No se pudo crear el pedido: " + result.error);
        }
    };

    const handleScanMesa = (data) => {
        if (!data) return;
        
        try {
            const qrData = typeof data === 'string' ? JSON.parse(data) : data;
            console.log('📱 QR escaneado en pedidos:', qrData);
            
            if (qrData.mesaId) {
                updateMesaId(qrData.mesaId, qrData.mesaNumero);
                Alert.alert(
                    "✅ Mesa asignada", 
                    `Mesa ${qrData.mesaNumero || ''} asignada correctamente. Confirma tu pedido.`
                );
            } else if (typeof data === 'string' && data.length > 10) {
                updateMesaId(data);
                Alert.alert("✅ Mesa asignada", "Mesa asignada correctamente. Confirma tu pedido.");
            } else {
                Alert.alert("Error", "QR inválido. Por favor escanea el QR de tu mesa.");
            }
        } catch (error) {
            if (typeof data === 'string' && data.length > 10) {
                updateMesaId(data);
                Alert.alert("✅ Mesa asignada", "Mesa asignada correctamente. Confirma tu pedido.");
            } else {
                Alert.alert("Error", "QR inválido. Por favor escanea el QR de tu mesa.");
            }
        }
    };

    const handleLiberarMesa = async () => {
        if (!mesaId) return;

        Alert.alert(
            'Finalizar mesa',
            '¿Querés liberar esta mesa y desvincularla del cliente?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Sí, liberar',
                    style: 'destructive',
                    onPress: async () => {
                        setLiberandoMesa(true);
                        const result = await mesaService.liberarMesa(mesaId);
                        setLiberandoMesa(false);

                        if (result.ok) {
                            await clearMesa();
                            Alert.alert('Mesa liberada', 'La mesa quedó disponible nuevamente.');
                            router.replace('/(cliente)/cliente_home');
                            return;
                        }

                        Alert.alert('Error', result.error || 'No se pudo liberar la mesa.');
                    }
                }
            ]
        );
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

                        {mesaId && (
                            <View className="mb-4 bg-primary-700 p-3 rounded-xl">
                                <TextApp className="text-center text-gray-300 mb-1">
                                    🪑 Mesa {mesaNumero || 'Asignada'}
                                </TextApp>
                                <TextApp className="text-center text-gray-500 text-xs">
                                    ID: {mesaId.slice(0,8)}...
                                </TextApp>
                                <CustomButton
                                    textContent="Cambiar Mesa"
                                    variant="outline"
                                    size="sm"
                                    containerClassName="mt-2"
                                    onPress={() => setShowQrModal(true)}
                                />
                                <CustomButton
                                    textContent="Finalizar Mesa"
                                    variant="secondary"
                                    size="sm"
                                    containerClassName="mt-2"
                                    onPress={handleLiberarMesa}
                                    loading={liberandoMesa}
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