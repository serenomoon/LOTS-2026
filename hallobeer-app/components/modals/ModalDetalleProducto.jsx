import { Modal, View, ScrollView, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useState } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';

export function ModalDetalleProducto({
    visible,
    onClose,
    item,
    onAddToCart,
    cantidadEnCarrito = 0,
}) {
    if (!item) return null;

    const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
    const isBebida = item.tipo === 'bebida';

    const precioFormatted = parseFloat(item.precio || 0).toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    const getUri = (img) => {
        if (!img) return null;
        if (typeof img === 'string') return img;
        if (typeof img === 'object' && img.uri) return img.uri;
        return null;
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/80 justify-end">
                <TouchableOpacity
                    className="flex-1"
                    activeOpacity={1}
                    onPress={onClose}
                />

                <View className="bg-primary-900 rounded-t-3xl border-t border-primary-500/30 max-h-[85%] p-5 pb-8 shadow-2xl">
                    {/* Botón cerrar / Header */}
                    <View className="flex-row justify-between items-center mb-4">
                        <View className="flex-row items-center gap-2">
                            {item.tipo && (
                                <View className="bg-primary-800 px-3 py-1 rounded-full border border-white/20 flex-row items-center">
                                    <FontAwesome6
                                        name={isBebida ? 'wine-bottle' : 'utensils'}
                                        size={12}
                                        color="#8FD943"
                                        style={{ marginRight: 6 }}
                                    />
                                    <TextApp className="text-white text-xs font-bold capitalize">{item.tipo}</TextApp>
                                </View>
                            )}

                            {item.tiempo_estimado && (
                                <View className="bg-accent-500 px-3 py-1 rounded-full flex-row items-center">
                                    <FontAwesome6 name="clock" size={12} color="#280C36" />
                                    <TextApp className="text-primary-900 text-xs font-black ml-1.5">
                                        {item.tiempo_estimado} min
                                    </TextApp>
                                </View>
                            )}
                        </View>

                        <TouchableOpacity
                            onPress={onClose}
                            className="w-9 h-9 rounded-full bg-primary-800 border border-primary-500/40 items-center justify-center"
                        >
                            <FontAwesome6 name="xmark" size={18} color="#9ca3af" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} className="mb-4">
                        {/* Carrusel o Imagen principal */}
                        {imagenes.length > 0 ? (
                            <ScrollView
                                horizontal
                                pagingEnabled
                                showsHorizontalScrollIndicator={false}
                                className="w-full h-56 rounded-2xl mb-4"
                            >
                                {imagenes.map((img, idx) => {
                                    const imgUri = getUri(img);
                                    if (!imgUri) return null;
                                    return (
                                        <View key={idx} className="w-80 h-56 mr-2 rounded-2xl overflow-hidden bg-primary-800">
                                            <Image
                                                source={{ uri: imgUri }}
                                                style={{ width: '100%', height: '100%' }}
                                                contentFit="cover"
                                            />
                                        </View>
                                    );
                                })}
                            </ScrollView>
                        ) : (
                            <View className="w-full h-44 rounded-2xl bg-primary-800 items-center justify-center mb-4 border border-primary-500/20">
                                <FontAwesome6
                                    name={isBebida ? 'wine-glass-empty' : 'utensils'}
                                    size={60}
                                    color="#ab57a8"
                                />
                                <TextApp className="text-bone-300 text-sm mt-3">Sin imagen disponible</TextApp>
                            </View>
                        )}

                        {/* Título */}
                        <TextApp className="text-3xl font-black text-white mb-3">
                            {item.nombre}
                        </TextApp>

                        {/* Descripción Completa */}
                        <TextApp className="text-bone-200 text-base leading-6 mb-6">
                            {item.descripcion || 'Sin descripción detallada disponible.'}
                        </TextApp>
                    </ScrollView>

                    {/* Footer: Precio y Agregar al Carrito */}
                    <View className="flex-row items-center justify-between pt-3 border-t border-primary-700/60 gap-3">
                        <View className="flex-1 shrink">
                            <TextApp
                                className="text-2xl font-black text-accent-500"
                                numberOfLines={1}
                                adjustsFontSizeToFit
                            >
                                ${precioFormatted}
                            </TextApp>
                        </View>

                        {onAddToCart && (
                            <View className="flex-row items-center shrink-0 gap-2">
                                {cantidadEnCarrito > 0 && (
                                    <View className="bg-white/10 px-2.5 py-2.5 rounded-xl border border-white/20 flex-row items-center">
                                        <FontAwesome6 name="circle-check" size={16} color="#8FD943" />
                                        <TextApp className="text-white text-xs font-black ml-1.5">
                                            x{cantidadEnCarrito}
                                        </TextApp>
                                    </View>
                                )}

                                <CustomButton
                                    onPress={() => {
                                        onAddToCart(item);
                                    }}
                                    textContent={cantidadEnCarrito > 0 ? 'Agregar otro' : 'Agregar al pedido'}
                                    icon={<FontAwesome6 name="circle-plus" size={18} color="#280C36" />}
                                    variant="primary"
                                    size="md"
                                    containerClassName="px-4 py-3 rounded-2xl"
                                    textClassName="font-extrabold text-sm"
                                />
                            </View>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}
