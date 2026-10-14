import {
    View,
    FlatList,
    TouchableOpacity,
    Image,
    useWindowDimensions,
} from 'react-native';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useState, useEffect, useMemo } from 'react';
import { ScreenWrapper, TextApp, HeaderBar, CustomButton, QrScannerModal, useModal } from '@/components';
import { useCart, useAuth } from '@/hooks';
import { crearPedido, reenviarPedidoModificado, mesaService } from '@/services';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ============================================
// CONSTANTES DE LAYOUT (calibrar si hace falta)
// ============================================
const CARD_MARGIN = 10;          // mb-2.5 = 10px
const MIN_CARD_HEIGHT = 120;     // altura mínima para que el contenido entre
const MAX_CARD_HEIGHT = 180;     // altura máxima para que no se vea gigante
const DESIRED_CARDS_VISIBLE = 4; // cuántas cards querés que entren idealmente

// Alturas aproximadas de las secciones fijas (ajustar con onLayout si hace falta)
const HEADER_BAR_HEIGHT = 60;      // HeaderBar
const TITLE_SECTION_HEIGHT = 52;   // "Mi Pedido" + Mesa
const BOTTOM_PANEL_HEIGHT = 190;   // panel inferior (resumen + botones)

export default function PedidosScreen() {
    const router = useRouter();
    const { height: SCREEN_HEIGHT } = useWindowDimensions();
    const insets = useSafeAreaInsets();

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

    // ============================================
    // CÁLCULO DINÁMICO: card + snap + lista + espaciadores
    // ============================================
    const { cardHeight, snapInterval, listHeight, spacerHeight } = useMemo(() => {
        // Espacio vertical disponible para la lista
        const availableHeight =
            SCREEN_HEIGHT
            - insets.top
            - insets.bottom
            - HEADER_BAR_HEIGHT
            - TITLE_SECTION_HEIGHT
            - BOTTOM_PANEL_HEIGHT;

        // Altura ideal por card (sin contar margen)
        const idealCardHeight =
            (availableHeight / DESIRED_CARDS_VISIBLE) - CARD_MARGIN;

        const finalCardHeight = Math.max(
            MIN_CARD_HEIGHT,
            Math.min(MAX_CARD_HEIGHT, Math.floor(idealCardHeight))
        );

        const finalSnapInterval = finalCardHeight + CARD_MARGIN;

        // 🔑 Cuántas cards ENTERAS entran en el espacio disponible
        const cardsThatFit = Math.max(
            1,
            Math.floor(availableHeight / finalSnapInterval)
        );

        // 🔑 Altura exacta de la lista = múltiplo del snap
        const finalListHeight =
            cardsThatFit * finalSnapInterval - CARD_MARGIN;

        // 🔑 Espacio sobrante dividido en 2 (arriba y abajo de la lista)
        const remainingSpace = availableHeight - finalListHeight;
        const finalSpacerHeight = Math.max(0, Math.floor(remainingSpace / 2));

        return {
            cardHeight: finalCardHeight,
            snapInterval: finalSnapInterval,
            listHeight: finalListHeight,
            spacerHeight: finalSpacerHeight,
        };
    }, [SCREEN_HEIGHT, insets.top, insets.bottom]);

    // ✅ Detectar pedido rechazado
    useEffect(() => {
        const detectarPedidoRechazado = async () => {
            if (!user?.id || !mesaId || rejectedPedidoId) return;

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
                setRejectedPedidoId(pedidoRechazado.id);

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

                if (cartItems.length === 0 && itemsParaCarrito.length > 0) {
                    loadRejectedPedido(pedidoRechazado.id, itemsParaCarrito);
                }
            }
        };

        detectarPedidoRechazado();
    }, [user?.id, mesaId, rejectedPedidoId]);

    const totalItems = cartItems.reduce((acc, i) => acc + i.cantidad, 0);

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
        let result;

        if (rejectedPedidoId) {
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
            result = await crearPedido({
                userId: user?.id,
                mesaId: idMesa,
                mesaNumero: numMesa || '?',
                cartItems: cartItems,
                total: total,
                tiempoEstimado: tiempoEstimadoTotal,
            });
        }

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
    // ITEM DEL CARRITO (altura dinámica)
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

        // Escalamos los elementos internos según la altura disponible
        const imageSize = Math.max(48, Math.min(64, cardHeight * 0.42));

        return (
            <View
                style={{ height: cardHeight }}
                className="bg-primary-700/90 rounded-2xl mb-2.5 border border-primary-500/40 overflow-hidden p-3 shadow-xl justify-between"
            >
                {/* FILA SUPERIOR */}
                <View className="flex-row items-center">
                    <View
                        style={{ width: imageSize, height: imageSize }}
                        className="rounded-xl overflow-hidden bg-primary-800 mr-3 border border-primary-500/30"
                    >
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
                                    size={imageSize * 0.35}
                                    color="#ab57a8"
                                />
                            </View>
                        )}
                    </View>

                    <View className="flex-1 mr-2">
                        <TextApp
                            className="text-xl font-black text-white leading-tight"
                            numberOfLines={1}
                        >
                            {item.nombre}
                        </TextApp>
                        <TextApp className="text-bone-200 text-sm font-semibold mt-0.5">
                            ${precioUnitario} c/u
                        </TextApp>
                    </View>

                    <TouchableOpacity
                        onPress={() => {
                            try {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            } catch (e) { }
                            deleteFromCart(item.id);
                        }}
                        className="w-9 h-9 rounded-full bg-red-500/15 border border-red-500/30 items-center justify-center active:bg-red-500/30"
                    >
                        <Ionicons name="trash-outline" size={18} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                {/* SEPARADOR */}
                <View className="h-[1px] bg-primary-500/30 my-1.5" />

                {/* FILA INFERIOR */}
                <View className="flex-row items-center justify-between">
                    <View className="flex-1 mr-2">
                        <TextApp className="text-bone-300 text-xs font-bold uppercase tracking-wider mb-0.5">
                            Subtotal
                        </TextApp>
                        <TextApp className="text-2xl font-black text-accent-500" numberOfLines={1} adjustsFontSizeToFit>
                            ${subtotal}
                        </TextApp>
                    </View>

                    <View className="flex-row items-center bg-primary-800/90 rounded-xl border border-primary-500/60 p-1 gap-1.5">
                        <TouchableOpacity
                            onPress={() => {
                                try {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                } catch (e) { }
                                removeFromCart(item.id);
                            }}
                            className="w-9 h-9 rounded-lg bg-primary-700 border border-primary-500/40 justify-center items-center active:bg-accent-500/20"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <FontAwesome6 name="minus" size={13} color="#8FD943" />
                        </TouchableOpacity>

                        <View className="min-w-[28px] justify-center items-center px-1">
                            <TextApp className="text-white font-black text-lg">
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
                            className="w-9 h-9 rounded-lg bg-accent-500 justify-center items-center active:opacity-80 shadow-md"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <FontAwesome6 name="plus" size={13} color="#280C36" />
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
            <View className="flex-row justify-between items-center px-4 pt-2 pb-2">
                <View className="flex-row items-baseline gap-2.5">
                    <TextApp className="text-3xl font-black text-accent-500">Mi Pedido</TextApp>
                    {mesaNumero && (
                        <TextApp className="text-bone-200 text-base font-bold">Mesa {mesaNumero}</TextApp>
                    )}
                </View>
            </View>

            {/* 🔑 ESPACIADOR SUPERIOR (mitad del sobrante) */}
            <View style={{ height: spacerHeight }} />

            {/* LISTA CON ALTURA FIJA = MÚLTIPLO EXACTO DEL SNAP */}
            <View style={{ height: listHeight }}>
                <FlatList
                    data={cartItems}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    style={{ flex: 1 }}
                    contentContainerStyle={{ paddingHorizontal: 16 }}
                    showsVerticalScrollIndicator={false}
                    snapToInterval={snapInterval}
                    snapToAlignment="start"
                    decelerationRate="fast"
                    disableIntervalMomentum={true}
                    getItemLayout={(data, index) => ({
                        length: snapInterval,
                        offset: snapInterval * index,
                        index,
                    })}
                    ListHeaderComponent={
                        !mesaId ? (
                            <View className="bg-yellow-500/10 border-2 border-yellow-500/40 rounded-2xl p-3 mb-3 flex-row items-center">
                                <View className="w-10 h-10 rounded-full bg-yellow-500/20 justify-center items-center mr-3">
                                    <FontAwesome6 name="qrcode" size={18} color="#F59E0B" />
                                </View>
                                <View className="flex-1">
                                    <TextApp className="text-yellow-500 font-bold text-base">
                                        Mesa no asignada
                                    </TextApp>
                                    <TextApp className="text-bone-300 text-sm mt-0.5">
                                        Escaneá el QR de tu mesa para confirmar el pedido
                                    </TextApp>
                                </View>
                            </View>
                        ) : null
                    }
                />
            </View>

            {/* 🔑 ESPACIADOR INFERIOR (la otra mitad del sobrante) */}
            <View style={{ height: spacerHeight }} />

            {/* PANEL INFERIOR FIJO */}
            <View className="bg-primary-900 border-t border-primary-500/40 px-4 pt-2.5 pb-4 shadow-2xl">
                <View className="bg-primary-700/90 border border-primary-500/40 rounded-xl p-3 mb-2 shadow-md">
                    <View className="flex-row items-center justify-between pb-1.5 border-b border-primary-500/30">
                        <View className="flex-row items-center">
                            <FontAwesome6 name="clock" size={14} color="#8FD943" style={{ marginRight: 6 }} />
                            <TextApp className="text-bone-200 text-sm font-semibold">Tiempo estimado</TextApp>
                        </View>
                        <TextApp className="text-white text-base font-black">{tiempoEstimadoTotal} min</TextApp>
                    </View>

                    <View className="flex-row justify-between items-center pt-1.5">
                        <TextApp className="text-white text-lg font-black">Total</TextApp>
                        <TextApp className="text-accent-500 text-2xl font-black" numberOfLines={1} adjustsFontSizeToFit>
                            ${total.toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </TextApp>
                    </View>
                </View>

                <View className="flex-row gap-2">
                    <CustomButton
                        textContent="Seguir agregando"
                        variant="purple"
                        size="md"
                        icon={<FontAwesome6 name="plus" size={14} color="#8FD943" />}
                        containerClassName="flex-1 rounded-xl border-primary-400/60 py-2.5"
                        textClassName="text-bone-100 font-extrabold text-sm"
                        onPress={() => router.back()}
                    />

                    <CustomButton
                        textContent={
                            rejectedPedidoId
                                ? 'Reenviar'
                                : mesaId
                                    ? 'Confirmar'
                                    : 'Escanear Mesa'
                        }
                        variant="primary"
                        size="md"
                        icon={
                            <FontAwesome6
                                name={mesaId ? 'paper-plane' : 'qrcode'}
                                size={14}
                                color="#280C36"
                            />
                        }
                        onPress={handleConfirm}
                        loading={loading}
                        containerClassName="flex-1 rounded-xl py-2.5"
                        textClassName="font-black text-sm"
                    />
                </View>
            </View>

            <QrScannerModal
                visible={showQrModal}
                onClose={() => setShowQrModal(false)}
                onScan={handleScanMesa}
            />

            {modalElement}
        </ScreenWrapper>
    );
}