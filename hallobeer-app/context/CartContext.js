import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [mesaId, setMesaId] = useState(null);

    useEffect(() => {
        const loadMesa = async () => {
            const savedMesaId = await AsyncStorage.getItem('mesaId');
            if (savedMesaId) {
                setMesaId(savedMesaId);
            }
        };
        loadMesa();
    }, []);

    const updateMesaId = async (id) => {
        setMesaId(id);
        if (id) {
            await AsyncStorage.setItem('mesaId', id);
        } else {
            await AsyncStorage.removeItem('mesaId');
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

    const clearCart = () => setCartItems([]);

    const total = cartItems.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    const tiempoEstimadoTotal = cartItems.reduce((acc, item) => Math.max(acc, item.tiempo_estimado || 0), 0);

    return (
        <CartContext.Provider value={{ 
            cartItems, addToCart, removeFromCart, clearCart, total, tiempoEstimadoTotal,
            mesaId, updateMesaId
        }}>
            {children}
        </CartContext.Provider>
    );
};
