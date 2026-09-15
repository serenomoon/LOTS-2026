import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { TextApp } from '@/components';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { crearPedido, reenviarPedidoModificado } from '@/services';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '@/components';
import { QrScannerModal, useModal } from '@/components';
import { mesaService } from '@/services';
import { supabase } from '@/lib/supabase';

export default function PedidosScreen() {
    const router = useRouter();
    const { 
        cartItems, 
        addToCart,
        removeFromCart, 
        deleteFromCart,
        total, 
        tiempoEstimadoTotal, 
        clearCart,
        clearMesa,
        mesaId, 
        mesaNumero,
        updateMesaId,
        rejectedPedidoId
    } = useCart();
    const { user } = useAuth();
    const { showAlert, showSuccess, showConfirm, modalElement } = useModal();
    const [loading, setLoading] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);
    const [liberandoMesa, setLiberandoMesa] = useState(false);

    const handleConfirm = async () => {
        if (cartItems.length === 0) return;

        const { data: todosLosPedidos, error } = await supabase
            .from('pedidos')
            .select('id, estado')
            .eq('cliente_registrado_id', user?.id);

        if (error) {
        console.log(error);
        showAlert('Error al verificar el estado de tus pedidos');
        return;
        }

        // Considerar activo cualquier pedido que NO esté en tu estado de cierre
        const pedidosActivos = todosLosPedidos?.filter(
            (p) => p.estado !== 'finalizado' && p.estado !== 'entregado' // pon aquí los de cierre
        );

        if (pedidosActivos && pedidosActivos.length > 0) {
            showAlert('¡Atención!', 'Debes esperar a que finalice.');
            return;
        }

        if (!mesaId) {
            setShowQrModal(true);
            return;
        }

        await placeOrder(mesaId, mesaNumero);
    };

    const placeOrder = async (idMesa, numMesa) => {
        setLoading(true);
        let result;
        
        if (rejectedPedidoId) {
            result = await reenviarPedidoModificado({
                pedidoId: rejectedPedidoId,
                mesaNumero: numMesa || '?',
                cartItems: cartItems,
                total: total,
                tiempoEstimado: tiempoEstimadoTotal
            });
        } else {
            result = await crearPedido({
                userId: user?.id,
                mesaId: idMesa,
                mesaNumero: numMesa || '?',
                cartItems: cartItems,
                total: total,
                tiempoEstimado: tiempoEstimadoTotal
            });
        }
        
        setLoading(false);

        if (result.success) {
            showSuccess(
                "¡Pedido Exitoso!",
                `Tu pedido está siendo evaluado por un mozo para que no haya inconvenientes.`,
                {
                    onClose: () => {
                        clearCart();
                        router.back();
                    }
                }
            );
        } else {
            showAlert("Error", "No se pudo crear el pedido: " + result.error);
        }
    };

    const handleScanMesa = (data) => {
        if (!data) return;
        
        try {
            const qrData = typeof data === 'string' ? JSON.parse(data) : data;
            console.log('📱 QR escaneado en pedidos:', qrData);
            
            if (qrData.mesaId) {
                updateMesaId(qrData.mesaId, qrData.mesaNumero);
                showSuccess(
                    "✅ Mesa asignada", 
                    `Mesa ${qrData.mesaNumero || ''} asignada correctamente. Confirma tu pedido.`
                );
            } else if (typeof data === 'string' && data.length > 10) {
                updateMesaId(data);
                showSuccess("✅ Mesa asignada", "Mesa asignada correctamente. Confirma tu pedido.");
            } else {
                showAlert("Error", "QR inválido. Por favor escanea el QR de tu mesa.");
            }
        } catch (error) {
            if (typeof data === 'string' && data.length > 10) {
                updateMesaId(data);
                showSuccess("✅ Mesa asignada", "Mesa asignada correctamente. Confirma tu pedido.");
            } else {
                showAlert("Error", "QR inválido. Por favor escanea el QR de tu mesa.");
            }
        }
    };

    const handleLiberarMesa = async () => {
        if (!mesaId) return;

        showConfirm(
            'Finalizar mesa',
            '¿Querés liberar esta mesa y desvincularla del cliente?',
            {
                acceptText: 'Sí, liberar',
                onAccept: async () => {
                    setLiberandoMesa(true);
                    const result = await mesaService.liberarMesa(mesaId);
                    setLiberandoMesa(false);

                    if (result.ok) {
                        await clearMesa();
                        showSuccess('Mesa liberada', 'La mesa quedó disponible nuevamente.');
                        router.replace('/(cliente)/cliente_home');
                        return;
                    }

                    showAlert('Error', result.error || 'No se pudo liberar la mesa.');
                }
            }
        );
    };

    const renderItem = ({ item }) => (
        <View className="bg-primary-700 p-4 rounded-xl mb-3 border border-secondary-500">
            <View className="flex-row justify-between items-start mb-2">
                <View className="flex-1 pr-2">
                    <TextApp className="text-lg font-bold text-white leading-tight">{item.nombre}</TextApp>
                    <TextApp className="text-primary-300 text-xs">Precio unitario: ${item.precio}</TextApp>
                </View>
                <TouchableOpacity onPress={() => deleteFromCart(item.id)} className="p-2 -mr-2 -mt-2">
                    <Ionicons name="trash-outline" size={22} color="#ef4444" />
                </TouchableOpacity>
            </View>
            
            <View className="flex-row justify-between items-center mt-1">
                <View className="flex-row items-center bg-primary-800 rounded-full border border-primary-500/50">
                    <TouchableOpacity 
                        onPress={() => removeFromCart(item.id)} 
                        className="w-10 h-10 justify-center items-center rounded-l-full"
                    >
                        <Ionicons name="remove" size={20} color="#8FD943" />
                    </TouchableOpacity>
                    
                    <View className="w-8 justify-center items-center">
                        <TextApp className="text-white font-bold text-lg">{item.cantidad}</TextApp>
                    </View>
                    
                    <TouchableOpacity 
                        onPress={() => addToCart(item)} 
                        className="w-10 h-10 justify-center items-center rounded-r-full"
                    >
                        <Ionicons name="add" size={20} color="#8FD943" />
                    </TouchableOpacity>
                </View>
                
                <TextApp className="text-xl font-bold text-secondary-500">
                    ${(item.precio * item.cantidad).toFixed(2)}
                </TextApp>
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
                            textContent={rejectedPedidoId ? "Reenviar Pedido Corregido" : (mesaId ? "Confirmar Pedido" : "Escanear Mesa para Pedir")}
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
            {modalElement}
        </View>
    );
}