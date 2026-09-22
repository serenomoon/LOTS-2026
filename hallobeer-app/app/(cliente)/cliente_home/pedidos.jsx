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

        const subtotal = (item.precio * item.cantidad).toLocaleString('es-AR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        const precioUnitario = parseFloat(item.precio || 0).toLocaleString('es-AR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        return (
            <View className="bg-primary-700/90 rounded-2xl mb-4 border border-primary-500/40 overflow-hidden p-4 shadow-xl">
                {/* FILA SUPERIOR: Imagen, Nombre, Precio Unitario y Tacho */}
                <View className="flex-row items-center mb-3">
                    {/* IMAGEN */}
                    <View className="w-16 h-16 rounded-xl overflow-hidden bg-primary-800 mr-3.5 border border-primary-500/30">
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

                    {/* NOMBRE Y PRECIO UNITARIO */}
                    <View className="flex-1 mr-2">
                        <TextApp
                            className="text-2xl font-black text-white leading-snug"
                            numberOfLines={1}
                        >
                            {item.nombre}
                        </TextApp>
                        <TextApp className="text-bone-200 text-base font-semibold mt-0.5">
                            ${precioUnitario} c/u
                        </TextApp>
                    </View>

                    {/* BOTÓN ELIMINAR (TACHO) */}
                    <TouchableOpacity
                        onPress={() => {
                            try {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            } catch (e) { }
                            deleteFromCart(item.id);
                        }}
                        className="w-10 h-10 rounded-full bg-red-500/15 border border-red-500/30 items-center justify-center active:bg-red-500/30"
                    >
                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                {/* SEPARADOR SUTIL */}
                <View className="h-[1px] bg-primary-500/30 mb-3" />

                {/* FILA INFERIOR (ABAJO DE TODO): Subtotal y Selector de Cantidad Ergónomico */}
                <View className="flex-row items-center justify-between">
                    {/* SUBTOTAL */}
                    <View className="flex-1 mr-3">
                        <TextApp className="text-bone-300 text-base font-semibold uppercase tracking-wider mb-0.5">
                            Subtotal
                        </TextApp>
                        <TextApp className="text-4xl font-black text-accent-500" numberOfLines={1} adjustsFontSizeToFit>
                            ${subtotal}
                        </TextApp>
                    </View>

                    {/* SELECTOR DE CANTIDAD (BOTONES GRANDES Y CÓMODOS) */}
                    <View className="flex-row items-center bg-primary-800/90 rounded-2xl border border-primary-500/60 p-1.5 gap-2">
                        <TouchableOpacity
                            onPress={() => {
                                try {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                } catch (e) { }
                                removeFromCart(item.id);
                            }}
                            className="w-11 h-11 rounded-xl bg-primary-700 border border-primary-500/40 justify-center items-center active:bg-accent-500/20"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <FontAwesome6 name="minus" size={16} color="#8FD943" />
                        </TouchableOpacity>

                        <View className="min-w-[36px] justify-center items-center px-1">
                            <TextApp className="text-white font-black text-xl">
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
                            className="w-11 h-11 rounded-xl bg-accent-500 justify-center items-center active:opacity-80 shadow-md"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <FontAwesome6 name="plus" size={16} color="#280C36" />
                        </TouchableOpacity>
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
                    <View className="w-28 h-28 rounded-full bg-primary-700/50 justify-center items-center mb-4 border border-primary-500/30">
                        <Ionicons name="cart-outline" size={60} color="#ab57a8" />
                    </View>

                    <TextApp className="text-white text-2xl font-black text-center">
                        Tu pedido está vacío
                    </TextApp>

                    <TextApp className="text-bone-300 text-base text-center mt-2 mb-6">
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

            {/* TÍTULO Y MESA */}
            <View className="flex-row justify-between items-center px-4 pt-2 pb-3">
                <View className="flex-row items-baseline gap-2.5">
                    <TextApp className="text-3xl font-black text-accent-500">Mi Pedido</TextApp>
                    {mesaNumero && (
                        <TextApp className="text-bone-200 text-base font-bold">Mesa {mesaNumero}</TextApp>
                    )}
                </View>
            </View>

            {/* LISTA DE ITEMS */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30 }}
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
                <View className="bg-primary-700/90 border border-primary-500/40 rounded-2xl p-5 mb-5 shadow-lg">
                    <View className="flex-row items-center mb-4 pb-2.5 border-b border-primary-500/30">
                        <FontAwesome6 name="receipt" size={22} color="#8FD943" />
                        <TextApp className="text-white font-black ml-3 text-2xl">
                            Resumen del Pedido
                        </TextApp>
                    </View>

                    {/* Tiempo estimado */}
                    <View className="flex-row justify-between items-center py-3 border-b border-primary-500/20">
                        <View className="flex-row items-center">
                            <FontAwesome6 name="clock" size={18} color="#8FD943" style={{ width: 24 }} />
                            <TextApp className="text-bone-200 text-lg font-semibold ml-1">Tiempo estimado</TextApp>
                        </View>
                        <TextApp className="text-white text-lg font-black">{tiempoEstimadoTotal} min</TextApp>
                    </View>

                    {/* Cantidad de items */}
                    <View className="flex-row justify-between items-center py-3 border-b border-primary-500/20">
                        <View className="flex-row items-center">
                            <FontAwesome6 name="box" size={18} color="#8FD943" style={{ width: 24 }} />
                            <TextApp className="text-bone-200 text-lg font-semibold ml-1">Productos</TextApp>
                        </View>
                        <TextApp className="text-white text-lg font-black">{totalItems}</TextApp>
                    </View>

                    {/* Total */}
                    <View className="flex-row justify-between items-center pt-4 mt-1">
                        <TextApp className="text-white text-2xl font-black">Total</TextApp>
                        <TextApp className="text-accent-500 text-4xl font-black" numberOfLines={1} adjustsFontSizeToFit>
                            ${total.toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </TextApp>
                    </View>
                </View>

                {/* BOTÓN SEGUIR AGREGANDO */}
                <CustomButton
                    textContent="Seguir agregando"
                    variant="purple"
                    size="lg"
                    icon={<FontAwesome6 name="plus" size={18} color="#8FD943" />}
                    containerClassName="mb-3 rounded-2xl border-primary-400/60"
                    textClassName="text-bone-100 font-extrabold"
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
                    containerClassName="rounded-2xl"
                    textClassName="font-black"
                />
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