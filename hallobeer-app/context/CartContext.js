import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [mesaId, setMesaId] = useState(null);
    const [mesaNumero, setMesaNumero] = useState(null); // ✅ Nuevo
    const [rejectedPedidoId, setRejectedPedidoId] = useState(null); // ✅ Para modificar pedido rechazado
    const [mesaQrValidada, setMesaQrValidadaState] = useState(false); // ✅ Para saber si la mesa está escaneada
    const [isCartLoading, setIsCartLoading] = useState(true); // ✅ Evita race conditions al cargar AsyncStorage

    useEffect(() => {
        const loadMesa = async () => {
            const savedMesaId = await AsyncStorage.getItem('mesaId');
            const savedMesaNumero = await AsyncStorage.getItem('mesaNumero'); // ✅ Nuevo
            const savedQrVal = await AsyncStorage.getItem('mesaQrValidada');
            if (savedMesaId) {
                setMesaId(savedMesaId);
            }
            if (savedMesaNumero) {
                setMesaNumero(savedMesaNumero);
            }
            if (savedQrVal === 'true') {
                setMesaQrValidadaState(true);
            }
            setIsCartLoading(false);
        };
        loadMesa();
    }, []);

    const updateMesaId = async (id, numero) => {
        setMesaId(id);
        setMesaNumero(numero || null);

        if (id) {
            await AsyncStorage.setItem('mesaId', id);
            if (numero) {
                await AsyncStorage.setItem('mesaNumero', String(numero));
            } else {
                await AsyncStorage.removeItem('mesaNumero');
            }
        } else {
            await AsyncStorage.removeItem('mesaId');
            await AsyncStorage.removeItem('mesaNumero');
        }
    };

    const setMesaQrValidada = async (val) => {
        setMesaQrValidadaState(val);
        if (val) {
            await AsyncStorage.setItem('mesaQrValidada', 'true');
        } else {
            await AsyncStorage.removeItem('mesaQrValidada');
        }
    };

    const addToCart = (product) => {
        setCartItems((prevItems) => {
            const existingItem = prevItems.find(item => item.id === product.id);
            if (existingItem) {
                return prevItems.map(item =>
                    item.id === product.id
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }
            return [...prevItems, { ...product, cantidad: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCartItems((prevItems) => {
            const existingItem = prevItems.find(item => item.id === productId);
            if (existingItem && existingItem.cantidad > 1) {
                return prevItems.map(item =>
                    item.id === productId
                        ? { ...item, cantidad: item.cantidad - 1 }
                        : item
                );
            }
            return prevItems.filter(item => item.id !== productId);
        });
    };

    const deleteFromCart = (productId) => {
        setCartItems((prevItems) => prevItems.filter(item => item.id !== productId));
    };

    const clearCart = () => {
        setCartItems([]);
        setRejectedPedidoId(null);
    };

    const loadRejectedPedido = (pedidoId, items) => {
        setRejectedPedidoId(pedidoId);
        setCartItems(items);
    };

    const clearMesa = async () => {
        setMesaId(null);
        setMesaNumero(null);
        setMesaQrValidadaState(false);
        await AsyncStorage.removeItem('mesaId');
        await AsyncStorage.removeItem('mesaNumero');
        await AsyncStorage.removeItem('mesaQrValidada');
    };

    const total = cartItems.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    const tiempoEstimadoTotal = cartItems.reduce((acc, item) => Math.max(acc, item.tiempo_estimado || 0), 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            deleteFromCart,
            clearCart,
            clearMesa,
            total,
            tiempoEstimadoTotal,
            mesaId,
            mesaNumero,
            updateMesaId,
            rejectedPedidoId,
            setRejectedPedidoId,
            loadRejectedPedido,
            mesaQrValidada,
            setMesaQrValidada,
            isCartLoading,
        }}>
            {children}
        </CartContext.Provider>
    );
};