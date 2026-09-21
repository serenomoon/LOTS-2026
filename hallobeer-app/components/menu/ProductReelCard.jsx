import {
    View,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import { useState, useRef, memo } from 'react';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '@/components';
import {
    CARD_HEIGHT,
    CARD_GAP,
    SCREEN_WIDTH_CONST,
} from '@/constants/menuConstants';

export const ProductReelCard = memo(function ProductReelCard({
    item,
    onAddToCart,
    cantidadEnCarrito = 0,
}) {
    const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
    const [activeIndex, setActiveIndex] = useState(0);
    const [containerWidth, setContainerWidth] = useState(0);
    const imagesScrollRef = useRef(null);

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
        <View style={{ height: CARD_HEIGHT, marginBottom: CARD_GAP }} className="px-3">
            <View className="relative w-full h-full rounded-3xl overflow-hidden bg-primary-900">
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
                                    <View
                                        key={`img-${item.id}-${idx}`}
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
                                    </View>
                                );
                            })}
                        </ScrollView>
                    ) : (
                        <View className="flex-1 items-center justify-center bg-primary-800">
                            <FontAwesome6
                                name={isBebida ? 'wine-glass-empty' : 'utensils'}
                                size={80}
                                color="#ab57a8"
                            />
                            <TextApp className="text-bone-300 text-sm mt-4">Sin imagen disponible</TextApp>
                        </View>
                    )}

                    <View className="absolute inset-0 bg-black/40" pointerEvents="none" />
                </View>

                {imagenes.length > 1 && (
                    <>
                        <View className="absolute top-4 right-4 bg-black/60 px-3 py-1.5 rounded-full border border-white/20 z-20">
                            <TextApp className="text-white text-xs font-bold">
                                📷 {activeIndex + 1} / {imagenes.length}
                            </TextApp>
                        </View>

                        <View className="absolute bottom-40 left-0 right-0 flex-row justify-center items-center z-20">
                            {imagenes.map((_, idx) => (
                                <TouchableOpacity
                                    key={`dot-${idx}`}
                                    onPress={() => irAFoto(idx)}
                                    className={`h-1.5 rounded-full mx-1 ${idx === activeIndex ? 'w-6 bg-accent-500' : 'w-2 bg-white/50'
                                        }`}
                                />
                            ))}
                        </View>
                    </>
                )}

                {item.tipo && (
                    <View className="absolute top-4 left-4 bg-primary-900/90 px-3 py-1.5 rounded-full border border-white/20 z-10 flex-row items-center">
                        <FontAwesome6
                            name={isBebida ? 'wine-bottle' : 'utensils'}
                            size={11}
                            color="#8FD943"
                            style={{ marginRight: 5 }}
                        />
                        <TextApp className="text-white text-xs font-bold capitalize">{item.tipo}</TextApp>
                    </View>
                )}

                <View className="absolute bottom-0 left-0 right-0 p-5 pb-6 z-10">
                    {item.tiempo_estimado && (
                        <View className="self-start bg-accent-500 px-3 py-1.5 rounded-full flex-row items-center mb-3">
                            <FontAwesome6 name="clock" size={12} color="#280C36" />
                            <TextApp className="text-primary-900 text-xs font-bold ml-1.5">
                                {item.tiempo_estimado} min
                            </TextApp>
                        </View>
                    )}

                    <TextApp className="text-3xl font-black text-white mb-2 leading-9">
                        {item.nombre}
                    </TextApp>

                    {item.descripcion ? (
                        <TextApp className="text-bone-200 text-sm mb-3 leading-5" numberOfLines={3}>
                            {item.descripcion}
                        </TextApp>
                    ) : null}

                    <View className="flex-row items-center justify-between mt-2" style={{ gap: 8 }}>
                        {/* Precio */}
                        <View style={{ flexShrink: 0 }}>
                            <TextApp className="text-bone-300 text-xs">Precio</TextApp>
                            <TextApp className="text-2xl font-black text-accent-500">
                                ${precioFormatted}
                            </TextApp>
                        </View>

                        {/* Badge + Botón */}
                        <View className="flex-row items-center" style={{ gap: 6, flexShrink: 1 }}>
                            {cantidadEnCarrito > 0 && (
                                <View className="bg-white/20 backdrop-blur px-2 py-1.5 rounded-lg border border-white/30 flex-row items-center">
                                    <Ionicons name="checkmark-circle" size={14} color="#8FD943" />
                                    <TextApp className="text-white text-xs font-bold ml-1">
                                        x{cantidadEnCarrito}
                                    </TextApp>
                                </View>
                            )}

                            <TouchableOpacity
                                onPress={() => onAddToCart(item)}
                                className="bg-accent-500 px-4 py-2.5 rounded-xl flex-row items-center shadow-xl"
                                activeOpacity={0.85}
                            >
                                <Ionicons name="add-circle" size={18} color="#280C36" />
                                <TextApp className="text-primary-900 font-black ml-1.5 text-sm">
                                    {cantidadEnCarrito > 0 ? 'Otro' : 'Agregar'}
                                </TextApp>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
});