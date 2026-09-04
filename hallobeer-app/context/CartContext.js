import React, { createContext, useState, useContext } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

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
    const tiempoEstimadoTotal = cartItems.reduce((acc, item) => Math.max(acc, item.tiempo_estimado || 0), 0); // Asumimos el mayor tiempo o suma? Depende del negocio. Pongamos el máximo.

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, total, tiempoEstimadoTotal }}>
            {children}
        </CartContext.Provider>
    );
};
