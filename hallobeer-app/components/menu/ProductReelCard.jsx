import {
    View,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import { useState, useRef, memo } from 'react';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { TextApp } from '../ui/text';
import { ModalDetalleProducto } from '../modals/ModalDetalleProducto';
import {
    CARD_HEIGHT,
    CARD_GAP,
    SCREEN_WIDTH_CONST,
} from '@/constants/menuConstants';

function ProductReelCardComponent({
    item,
    onAddToCart,
    cantidadEnCarrito = 0,
    hasCart = false,
    cardHeight,
}) {
    const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
    const [activeIndex, setActiveIndex] = useState(0);
    const [containerWidth, setContainerWidth] = useState(0);
    const [showModalDetalle, setShowModalDetalle] = useState(false);
    const imagesScrollRef = useRef(null);

    const handleOpenDetalle = () => {
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) { }
        setShowModalDetalle(true);
    };

    const getUri = (img) => {
        if (!img) return null;
        if (typeof img === 'string') return img;
        if (typeof img === 'object' && img.uri) return img.uri;
        return null;
    };

    const handleScrollImg = (event) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        if (containerWidth > 0) {
            const index = Math.round(offsetX / containerWidth);
            if (index !== activeIndex && index >= 0 && index < imagenes.length) {
                setActiveIndex(index);
            }
        }
    };

    const irAFoto = (idx) => {
        setActiveIndex(idx);
        imagesScrollRef.current?.scrollTo({
            x: idx * containerWidth,
            animated: true,
        });
    };

    const precioFormatted = parseFloat(item.precio || 0).toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    const isBebida = item.tipo === 'bebida';

    return (
        <View style={{ height: cardHeight || CARD_HEIGHT, marginBottom: CARD_GAP }} className="px-3">
            <View className="relative w-full h-full rounded-3xl overflow-hidden bg-primary-900 shadow-2xl">
                {/* Imagen / Carousel */}
                <View
                    className="absolute inset-0"
                    onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
                >
                    {imagenes.length > 0 ? (
                        <ScrollView
                            ref={imagesScrollRef}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={handleScrollImg}
                            scrollEventThrottle={16}
                            nestedScrollEnabled={true}
                        >
                            {imagenes.map((img, idx) => {
                                const imgUri = getUri(img);
                                if (!imgUri) return null;
                                return (
                                    <TouchableOpacity
                                        key={`img-${item.id}-${idx}`}
                                        activeOpacity={0.95}
                                        onPress={handleOpenDetalle}
                                        style={{ width: containerWidth || SCREEN_WIDTH_CONST, height: '100%' }}
                                    >
                                        <Image
                                            source={{ uri: imgUri }}
                                            style={{ width: '100%', height: '100%' }}
                                            contentFit="cover"
                                            cachePolicy="disk"
                                            transition={0}
                                            recyclingKey={`${item.id}-${idx}`}
                                        />
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    ) : (
                        <TouchableOpacity
                            activeOpacity={0.95}
                            onPress={handleOpenDetalle}
                            className="flex-1 items-center justify-center bg-primary-800"
                        >
                            <FontAwesome6
                                name={isBebida ? 'wine-glass-empty' : 'utensils'}
                                size={80}
                                color="#ab57a8"
                            />
                            <TextApp className="text-bone-300 text-base mt-4 font-semibold">Sin imagen disponible</TextApp>
                        </TouchableOpacity>
                    )}

                    {/* Sombra sutil general */}
                    <View className="absolute inset-0 bg-black/10" pointerEvents="none" />
                </View>

                {/* HEADER SUPERIOR: Tipo, Tiempo Estimado y Paginador de Fotos */}
                <View className="absolute top-4 left-4 right-4 flex-row justify-between items-center z-20">
                    <View className="flex-row items-center gap-2">
                        {item.tipo && (
                            <View className="bg-primary-900/90 px-3.5 py-1.5 rounded-full border border-white/20 flex-row items-center">
                                <FontAwesome6
                                    name={isBebida ? 'wine-bottle' : 'utensils'}
                                    size={13}
                                    color="#8FD943"
                                    style={{ marginRight: 6 }}
                                />
                                <TextApp className="text-white text-sm font-bold capitalize">{item.tipo}</TextApp>
                            </View>
                        )}

                        {item.tiempo_estimado && (
                            <View className="bg-accent-500 px-3.5 py-1.5 rounded-full flex-row items-center shadow-md">
                                <FontAwesome6 name="clock" size={13} color="#280C36" />
                                <TextApp className="text-primary-900 text-sm font-black ml-1.5">
                                    {item.tiempo_estimado} min
                                </TextApp>
                            </View>
                        )}
                    </View>

                    {imagenes.length > 1 && (
                        <View className="bg-black/70 px-3.5 py-1.5 rounded-full border border-white/20 flex-row items-center">
                            <FontAwesome6 name="camera" size={13} color="#ffffff" style={{ marginRight: 6 }} />
                            <TextApp className="text-white text-sm font-bold">
                                {activeIndex + 1} / {imagenes.length}
                            </TextApp>
                        </View>
                    )}
                </View>

                {/* Puntos de paginación justo debajo del header superior */}
                {imagenes.length > 1 && (
                    <View className="absolute top-14 left-0 right-0 flex-row justify-center items-center z-20 mt-1">
                        {imagenes.map((_, idx) => (
                            <TouchableOpacity
                                key={`dot-${idx}`}
                                onPress={() => irAFoto(idx)}
                                className={`h-1.5 rounded-full mx-1 ${idx === activeIndex ? 'w-5 bg-accent-500' : 'w-1.5 bg-white/60'
                                    }`}
                            />
                        ))}
                    </View>
                )}

                {/* CONTENIDO INFERIOR TRANSPARENTE CON LECTURA NÍTIDA */}
                <View className={`absolute bottom-0 left-0 right-0 p-5 z-10 bg-black/25 ${hasCart ? 'pb-28' : 'pb-4'}`}>
                    <TouchableOpacity onPress={handleOpenDetalle} activeOpacity={0.85}>
                        <TextApp
                            className="text-3xl font-black text-white mb-1 leading-9"
                            style={{
                                textShadowColor: 'rgba(0, 0, 0, 0.9)',
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 4,
                            }}
                        >
                            {item.nombre}
                        </TextApp>

                        {item.descripcion ? (
                            <View className="mb-2">
                                <TextApp
                                    className="text-bone-200 text-sm font-normal"
                                    numberOfLines={1}
                                    style={{
                                        textShadowColor: 'rgba(0, 0, 0, 0.9)',
                                        textShadowOffset: { width: 0, height: 1 },
                                        textShadowRadius: 3,
                                    }}
                                >
                                    {item.descripcion}
                                </TextApp>
                                
                            </View>
                        ) : null}
                    </TouchableOpacity>

                    {/* Fila de Precio y Acción */}
                    <View className="flex-row items-center justify-between pt-1" style={{ gap: 12 }}>
                        {/* Precio */}
                        <View style={{ flexShrink: 0 }}>                            
                            <TextApp className="text-[24px] font-black text-accent-500">
                                ${precioFormatted}
                            </TextApp>
                        </View>

                        {/* Cantidad en carrito + Botón Agregar */}
                        <View className="flex-row items-center" style={{ gap: 8, flexShrink: 1 }}>
                            {cantidadEnCarrito > 0 && (
                                <View className="bg-white/20 backdrop-blur px-3 py-2 rounded-xl border border-white/30 flex-row items-center">
                                    <Ionicons name="checkmark-circle" size={16} color="#8FD943" />
                                    <TextApp className="text-white text-sm font-black ml-1.5">
                                        x{cantidadEnCarrito}
                                    </TextApp>
                                </View>
                            )}

                            <TouchableOpacity
                                onPress={() => onAddToCart(item)}
                                className="w-12 h-12 rounded-full bg-accent-500 items-center justify-center shadow-xl active:scale-95"
                                activeOpacity={0.85}
                            >
                                <Ionicons name="add" size={28} color="#280C36" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* MODAL DETALLE PRODUCTO */}
                <ModalDetalleProducto
                    visible={showModalDetalle}
                    onClose={() => setShowModalDetalle(false)}
                    item={item}
                    onAddToCart={onAddToCart}
                    cantidadEnCarrito={cantidadEnCarrito}
                />
            </View>
        </View>
    );
}

export const ProductReelCard = memo(ProductReelCardComponent);