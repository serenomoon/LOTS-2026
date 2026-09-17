// import { useState, useEffect, useCallback } from 'react';
// import { obtenerMensajes, suscribirMensajesMesa, enviarMensaje } from '@/services';
// import { supabase } from '@/lib/supabase';

// export function useChatRealtime({ mesaId, userId, esMozo = false, clienteId = null }) {
//     const [mensajes, setMensajes] = useState([]);
//     const [cargando, setCargando] = useState(true);
//     const [nuevoMensaje, setNuevoMensaje] = useState('');

//     useEffect(() => {
//         if (!mesaId) {
//             setMensajes([]);
//             setCargando(false);
//             return;
//         }

//         let subChannel;
//         setCargando(true);

//         const cargarChat = async () => {
//             const historial = await obtenerMensajes(mesaId);
//             setMensajes(historial || []);
//             setCargando(false);

//             subChannel = suscribirMensajesMesa(mesaId, (nuevoMsg) => {
//                 setMensajes((prev) => [...prev, nuevoMsg]);
//             });
//         };

//         cargarChat();

//         return () => {
//             if (subChannel) supabase.removeChannel(subChannel);
//         };
//     }, [mesaId]);

//     const handleEnviarMensaje = useCallback(async () => {
//         if (!nuevoMensaje.trim() || !mesaId) return;

//         const textoAEnviar = nuevoMensaje;
//         setNuevoMensaje('');

//         const res = await enviarMensaje({
//             mesaId,
//             remitenteId: userId,
//             mensaje: textoAEnviar,
//             esMozo,
//             clienteId: clienteId || userId,
//         });

//         if (res?.ok === false) {
//             console.error("Error al enviar mensaje:", res.error);
//         }
//     }, [nuevoMensaje, mesaId, userId, esMozo, clienteId]);

//     return {
//         mensajes,
//         cargando,
//         nuevoMensaje,
//         setNuevoMensaje,
//         enviarMensaje: handleEnviarMensaje,
//     };
// }
// hooks/useChatRealtime.js
import { useState, useEffect, useRef } from 'react';
import { obtenerMensajes, enviarMensaje, suscribirMensajesMesa } from '@/services/chat/chatService';

export const useChatRealtime = ({ mesaId, mesaNumero, userId, esMozo, clienteId }) => {
    const [mensajes, setMensajes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const channelRef = useRef(null);

    // ✅ 1. Cargar historial al inicio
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

    // ✅ 2. Suscripción realtime
    useEffect(() => {
        if (!mesaId) return;

        // Limpiar canal anterior si existe
        if (channelRef.current) {
            channelRef.current.unsubscribe();
        }

        // Crear nueva suscripción
        const channel = suscribirMensajesMesa(mesaId, (nuevoMsg) => {
            setMensajes((prev) => {
                // Evitar duplicados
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

    // ✅ 3. Enviar mensaje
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