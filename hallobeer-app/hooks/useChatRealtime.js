import { useState, useEffect, useCallback } from 'react';
import { obtenerMensajes, suscribirMensajesMesa, enviarMensaje } from '@/services';
import { supabase } from '@/lib/supabase';

export function useChatRealtime({ mesaId, userId, esMozo = false, clienteId = null }) {
    const [mensajes, setMensajes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [nuevoMensaje, setNuevoMensaje] = useState('');

    useEffect(() => {
        if (!mesaId) {
            setMensajes([]);
            setCargando(false);
            return;
        }

        let subChannel;
        setCargando(true);

        const cargarChat = async () => {
            const historial = await obtenerMensajes(mesaId);
            setMensajes(historial || []);
            setCargando(false);

            subChannel = suscribirMensajesMesa(mesaId, (nuevoMsg) => {
                setMensajes((prev) => [...prev, nuevoMsg]);
            });
        };

        cargarChat();

        return () => {
            if (subChannel) supabase.removeChannel(subChannel);
        };
    }, [mesaId]);

    const handleEnviarMensaje = useCallback(async () => {
        if (!nuevoMensaje.trim() || !mesaId) return;

        const textoAEnviar = nuevoMensaje;
        setNuevoMensaje('');

        const res = await enviarMensaje({
            mesaId,
            remitenteId: userId,
            mensaje: textoAEnviar,
            esMozo,
            clienteId: clienteId || userId,
        });

        if (res?.ok === false) {
            console.error("Error al enviar mensaje:", res.error);
        }
    }, [nuevoMensaje, mesaId, userId, esMozo, clienteId]);

    return {
        mensajes,
        cargando,
        nuevoMensaje,
        setNuevoMensaje,
        enviarMensaje: handleEnviarMensaje,
    };
}
