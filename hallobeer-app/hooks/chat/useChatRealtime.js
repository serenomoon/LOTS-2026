import { useState, useEffect, useRef } from 'react';
import { obtenerMensajes, enviarMensaje, suscribirMensajesMesa } from '@/services/chat/chatService';

export const useChatRealtime = ({ mesaId, mesaNumero, userId, esMozo, clienteId }) => {
    const [mensajes, setMensajes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const channelRef = useRef(null);

    useEffect(() => {
        if (!mesaId) return;

        const cargarHistorial = async () => {
            setCargando(true);
            const data = await obtenerMensajes(mesaId);
            setMensajes(data || []);
            setCargando(false);
        };

        cargarHistorial();
    }, [mesaId]);

    useEffect(() => {
        if (!mesaId) return;

        if (channelRef.current) {
            channelRef.current.unsubscribe();
        }

        const channel = suscribirMensajesMesa(mesaId, (nuevoMsg) => {
            setMensajes((prev) => {
                if (prev.some((m) => m.id === nuevoMsg.id)) return prev;
                return [...prev, nuevoMsg];
            });
        });

        channelRef.current = channel;

        return () => {
            if (channelRef.current) {
                channelRef.current.unsubscribe();
                channelRef.current = null;
            }
        };
    }, [mesaId]);

    const handleEnviarMensaje = async () => {
        if (!nuevoMensaje.trim() || !mesaId) return;

        const mensajeTexto = nuevoMensaje.trim();
        setNuevoMensaje('');

        try {
            await enviarMensaje({
                mesaId,
                mesaNumero,
                remitenteId: userId,
                clienteId,
                mensaje: mensajeTexto,
                esMozo,
            });
        } catch (error) {
            console.error('Error enviando mensaje:', error);
            setNuevoMensaje(mensajeTexto);
        }
    };

    return { mensajes, cargando, nuevoMensaje, setNuevoMensaje, enviarMensaje: handleEnviarMensaje };
};