import {
    View,
    FlatList,
    TouchableOpacity,
    ScrollView,
    Image,
} from 'react-native';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { ScreenWrapper, TextApp, HeaderBar, CustomButton, QrScannerModal, useModal } from '@/components';
import { useCart, useAuth } from '@/hooks';
import { crearPedido, reenviarPedidoModificado, mesaService } from '@/services';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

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
        rejectedPedidoId,
        setRejectedPedidoId,
        loadRejectedPedido,
    } = useCart();
    const { user } = useAuth();
    const { showAlert, showSuccess, showConfirm, modalElement } = useModal();
    const [loading, setLoading] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);
    const [liberandoMesa, setLiberandoMesa] = useState(false);

    // ✅ NUEVO: Detectar si hay un pedido rechazado al entrar a la pantalla
    useEffect(() => {
        const detectarPedidoRechazado = async () => {
            // Si no hay usuario, mesa, o ya hay un rejectedPedidoId, no hacer nada
            if (!user?.id || !mesaId || rejectedPedidoId) return;

            console.log('🔍 Buscando pedidos rechazados...');

            const { data: pedidoRechazado, error } = await supabase
                .from('pedidos')
                .select(`
                    id,
                    estado,
                    pedido_items:pedido_items(
                        cantidad,
                        productos:producto_id(
                            id,
                            nombre,
                            precio,
                            tiempo_estimado,
                            imagenes,
                            tipo
                        )
                    )
                `)
                .eq('cliente_registrado_id', user.id)
                .eq('mesa_id', mesaId)
                .eq('estado', 'rechazado')
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (error) {
                console.error('❌ Error buscando pedido rechazado:', error);
                return;
            }

            if (pedidoRechazado?.pedido_items?.length > 0) {
                console.log('✅ Pedido rechazado encontrado:', pedidoRechazado.id);

                // Guardar el ID del pedido rechazado
                setRejectedPedidoId(pedidoRechazado.id);

                // Cargar los items del pedido rechazado en el carrito
                const itemsParaCarrito = pedidoRechazado.pedido_items
                    .filter(item => item.productos)
                    .map((item) => ({
                        id: item.productos.id,
                        nombre: item.productos.nombre,
                        precio: item.productos.precio,
                        tiempo_estimado: item.productos.tiempo_estimado,
                        imagenes: item.productos.imagenes,
                        tipo: item.productos.tipo,
                        cantidad: item.cantidad,
                    }));

                // 👇 CARGAR LOS ITEMS AL CARRITO
                if (cartItems.length === 0 && itemsParaCarrito.length > 0) {
                    loadRejectedPedido(pedidoRechazado.id, itemsParaCarrito);
                    console.log('✅ Items cargados al carrito:', itemsParaCarrito.length);
                }
            }
        };

        detectarPedidoRechazado();
    }, [user?.id, mesaId, rejectedPedidoId]);

    const totalItems = cartItems.reduce((acc, i) => acc + i.cantidad, 0);

    const handleConfirm = async () => {
        console.log('🎯 handleConfirm LLAMADO');
        console.log('🎯 cartItems:', cartItems.length);
        console.log('🎯 rejectedPedidoId:', rejectedPedidoId);
        console.log('🎯 mesaId:', mesaId);

        if (cartItems.length === 0) return;
        if (!mesaId) {
            setShowQrModal(true);
            return;
        }
        await placeOrder(mesaId, mesaNumero);
    };

    const placeOrder = async (idMesa, numMesa) => {
        console.log('🎯🎯🎯 placeOrder LLAMADO');
        console.log('🎯 idMesa:', idMesa);
        console.log('🎯 rejectedPedidoId:', rejectedPedidoId);

        setLoading(true);
        let result;

        if (rejectedPedidoId) {
            console.log('🎯 → Ejecutando reenviarPedidoModificado');
            result = await reenviarPedidoModificado({
                pedidoId: rejectedPedidoId,
                mesaNumero: numMesa || '?',
                cartItems: cartItems,
                total: total,
                tiempoEstimado: tiempoEstimadoTotal,
            });

            if (result.success) {
                setRejectedPedidoId(null);
            }
        } else {
            console.log('🎯 → Ejecutando crearPedido');
            result = await crearPedido({
                userId: user?.id,
                mesaId: idMesa,
                mesaNumero: numMesa || '?',
                cartItems: cartItems,
                total: total,
                tiempoEstimado: tiempoEstimadoTotal,
            });
        }

        console.log('🎯 Resultado:', result);
        setLoading(false);

        if (result.success) {
            showSuccess(
                '¡Pedido Enviado!',
                `Tu pedido para la Mesa #${numMesa || '?'} ha sido enviado a la cocina.`,
                {
                    onAccept: () => {
                        clearCart();
                        router.replace('/(cliente)/cliente_home');
                    },
                }
            );
        } else {
            showAlert('Error', 'No se pudo crear el pedido: ' + result.error);
        }
    };

    const handleScanMesa = (data) => {
        if (!data) return;

        try {
            const qrData = typeof data === 'string' ? JSON.parse(data) : data;

            if (qrData.mesaId) {
                updateMesaId(qrData.mesaId, qrData.mesaNumero);
                showSuccess(
                    '✅ Mesa asignada',
                    `Mesa ${qrData.mesaNumero || ''} asignada correctamente. Confirma tu pedido.`
                );
            } else if (typeof data === 'string' && data.length > 10) {
                updateMesaId(data);
                showSuccess('✅ Mesa asignada', 'Mesa asignada correctamente. Confirma tu pedido.');
            } else {
                showAlert('Error', 'QR inválido. Por favor escanea el QR de tu mesa.');
            }
        } catch (error) {
            if (typeof data === 'string' && data.length > 10) {
                updateMesaId(data);
                showSuccess('✅ Mesa asignada', 'Mesa asignada correctamente. Confirma tu pedido.');
            } else {
                showAlert('Error', 'QR inválido. Por favor escanea el QR de tu mesa.');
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
                },
            }
        );
    };

    // ============================================
    // ITEM DEL CARRITO
    // ============================================
    const renderItem = ({ item }) => {
        const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
        const primeraImagen = imagenes[0];
        const imagenUri =
            typeof primeraImagen === 'string'
                ? primeraImagen
                : primeraImagen?.uri || null;

        // ✅ Formatear subtotal con separador de miles
        const subtotal = (item.precio * item.cantidad).toLocaleString('es-AR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        // ✅ Formatear precio unitario
        const precioUnitario = parseFloat(item.precio || 0).toLocaleString('es-AR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        return (
            <View className="bg-primary-700/90 rounded-2xl mb-3 border border-primary-500/40 overflow-hidden">
                <View className="flex-row p-4">
                    {/* IMAGEN */}
                    <View className="w-20 h-20 rounded-xl overflow-hidden bg-primary-800 mr-3">
                        {imagenUri ? (
                            <Image
                                source={{ uri: imagenUri }}
                                className="w-full h-full"
                                resizeMode="cover"
                            />
                        ) : (
                            <View className="flex-1 items-center justify-center">
                                <FontAwesome6
                                    name={item.tipo === 'bebida' ? 'wine-glass' : 'utensils'}
                                    size={24}
                                    color="#ab57a8"
                                />
                            </View>
                        )}
                    </View>

                    {/* INFO */}
                    <View className="flex-1">
                        <View className="flex-row justify-between items-start">
                            <TextApp
                                className="text-lg font-bold text-white leading-tight flex-1 mr-2"
                                numberOfLines={2}
                            >
                                {item.nombre}
                            </TextApp>

                            <TouchableOpacity
                                onPress={() => {
                                    try {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    } catch (e) { }
                                    deleteFromCart(item.id);
                                }}
                                className="p-1 -mr-1 -mt-1"
                            >
                                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                            </TouchableOpacity>
                        </View>

                        {/* ✅ Precio unitario con separador */}
                        <TextApp className="text-primary-300 text-xs mt-0.5">
                            ${precioUnitario} c/u
                        </TextApp>

                        {/* CANTIDAD + SUBTOTAL */}
                        <View className="flex-row justify-between items-center mt-3">
                            <View className="flex-row items-center bg-primary-800 rounded-full border border-primary-500/50">
                                <TouchableOpacity
                                    onPress={() => {
                                        try {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        } catch (e) { }
                                        removeFromCart(item.id);
                                    }}
                                    className="w-9 h-9 justify-center items-center"
                                >
                                    <Ionicons name="remove" size={18} color="#8FD943" />
                                </TouchableOpacity>

                                <View className="w-8 justify-center items-center">
                                    <TextApp className="text-white font-black text-base">
                                        {item.cantidad}
                                    </TextApp>
                                </View>

                                <TouchableOpacity
                                    onPress={() => {
                                        try {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        } catch (e) { }
                                        addToCart(item);
                                    }}
                                    className="w-9 h-9 justify-center items-center"
                                >
                                    <Ionicons name="add" size={18} color="#8FD943" />
                                </TouchableOpacity>
                            </View>

                            {/* ✅ Subtotal con separador */}
                            <TextApp className="text-xl font-black text-accent-500">
                                ${subtotal}
                            </TextApp>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    // ============================================
    // ESTADO VACÍO
    // ============================================
    if (cartItems.length === 0) {
        return (
            <ScreenWrapper className="flex-1" edges={['left', 'right']}>
                <HeaderBar subtitle="MI PEDIDO" />

                <View className="flex-1 justify-center items-center px-6">
                    <View className="w-28 h-28 rounded-full bg-primary-700/50 justify-center items-center mb-4">
                        <Ionicons name="cart-outline" size={60} color="#ab57a8" />
                    </View>

                    <TextApp className="text-white text-xl font-bold text-center">
                        Tu pedido está vacío
                    </TextApp>

                    <TextApp className="text-bone-300 text-sm text-center mt-2 mb-6">
                        Agregá productos del menú para armar tu pedido
                    </TextApp>

                    <CustomButton
                        textContent="Volver al menú"
                        variant="primary"
                        size="lg"
                        icon={<FontAwesome6 name="utensils" size={18} color="#280C36" />}
                        onPress={() => router.back()}
                    />
                </View>
            </ScreenWrapper>
        );
    }

    // ============================================
    // PANTALLA CON ITEMS
    // ============================================
    return (
        <ScreenWrapper className="flex-1" edges={['left', 'right']}>
            <HeaderBar subtitle="MI PEDIDO" />

            {/* TÍTULO Y CANTIDAD */}
            <View className="flex-row justify-between items-center px-4 pt-2 pb-3">
                <View>
                    <TextApp className="text-2xl font-black text-accent-500">Mi Pedido</TextApp>
                    {mesaNumero && (
                        <TextApp className="text-bone-300 text-xs">Mesa {mesaNumero}</TextApp>
                    )}
                </View>

                <View className="bg-accent-500 px-3 py-1.5 rounded-full flex-row items-center">
                    <Ionicons name="cart" size={14} color="#280C36" />
                    <TextApp className="text-primary-900 font-bold text-xs ml-1.5">
                        {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
                    </TextApp>
                </View>
            </View>

            {/* LISTA DE ITEMS */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
            >
                <FlatList
                    data={cartItems}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    scrollEnabled={false}
                />

                {/* CARD DE MESA (si no está asignada) */}
                {!mesaId && (
                    <View className="bg-yellow-500/10 border-2 border-yellow-500/40 rounded-2xl p-4 mb-4 flex-row items-center">
                        <View className="w-12 h-12 rounded-full bg-yellow-500/20 justify-center items-center mr-3">
                            <FontAwesome6 name="qrcode" size={20} color="#F59E0B" />
                        </View>
                        <View className="flex-1">
                            <TextApp className="text-yellow-500 font-bold text-sm">
                                Mesa no asignada
                            </TextApp>
                            <TextApp className="text-bone-300 text-xs mt-0.5">
                                Escaneá el QR de tu mesa para confirmar el pedido
                            </TextApp>
                        </View>
                    </View>
                )}

                {/* RESUMEN DEL PEDIDO */}
                <View className="bg-primary-700/90 border border-primary-500/40 rounded-2xl p-5 mb-4">
                    <View className="flex-row items-center mb-3">
                        <FontAwesome6 name="receipt" size={16} color="#8FD943" />
                        <TextApp className="text-white font-black ml-2 text-base">
                            Resumen del Pedido
                        </TextApp>
                    </View>

                    {/* Tiempo estimado */}
                    <View className="flex-row justify-between items-center py-2 border-b border-primary-500/20">
                        <View className="flex-row items-center">
                            <FontAwesome6 name="clock" size={14} color="#2b9e82" />
                            <TextApp className="text-bone-300 text-sm ml-2">Tiempo estimado</TextApp>
                        </View>
                        <TextApp className="text-white font-bold">{tiempoEstimadoTotal} min</TextApp>
                    </View>

                    {/* Cantidad de items */}
                    <View className="flex-row justify-between items-center py-2 border-b border-primary-500/20">
                        <View className="flex-row items-center">
                            <FontAwesome6 name="box" size={14} color="#2b9e82" />
                            <TextApp className="text-bone-300 text-sm ml-2">Productos</TextApp>
                        </View>
                        <TextApp className="text-white font-bold">{totalItems}</TextApp>
                    </View>

                    {/* Total */}
                    <View className="flex-row justify-between items-center pt-3 mt-1">
                        <TextApp className="text-white text-lg font-black">Total</TextApp>
                        <TextApp className="text-accent-500 text-3xl font-black">
                            ${total.toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </TextApp>
                    </View>
                </View>


                {/* BOTÓN CONFIRMAR */}
                <CustomButton
                    textContent="Seguir agregando"
                    variant="secondary"
                    size="lg"
                    icon={<FontAwesome6 name="plus" size={18} color="#fff" />}
                    containerClassName="mb-3"
                    onPress={() => router.back()}
                />

                {/* BOTÓN CONFIRMAR */}
                <CustomButton
                    textContent={
                        rejectedPedidoId
                            ? 'Reenviar Pedido Corregido'
                            : mesaId
                                ? 'Confirmar Pedido'
                                : 'Escanear Mesa para Pedir'
                    }
                    variant="primary"
                    size="lg"
                    icon={
                        <FontAwesome6
                            name={mesaId ? 'paper-plane' : 'qrcode'}
                            size={18}
                            color="#280C36"
                        />
                    }
                    onPress={handleConfirm}
                    loading={loading}
                />

                {/* BOTÓN LIBERAR MESA (debug/admin) */}
                {mesaId && false && (
                    <CustomButton
                        textContent="Finalizar Mesa"
                        variant="danger"
                        size="md"
                        containerClassName="mt-3"
                        onPress={handleLiberarMesa}
                        loading={liberandoMesa}
                    />
                )}
            </ScrollView>

            <QrScannerModal
                visible={showQrModal}
                onClose={() => setShowQrModal(false)}
                onScan={handleScanMesa}
            />

            {modalElement}
        </ScreenWrapper>
    );
}