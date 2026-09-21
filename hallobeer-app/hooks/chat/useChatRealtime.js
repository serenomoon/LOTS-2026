import { useState, useEffect, useRef } from 'react';
import { obtenerMensajes, enviarMensaje, suscribirMensajesMesa } from '@/services/chat/chatService';
import { supabase } from '@/lib/supabase';

export const useChatRealtime = ({ mesaId, mesaNumero, userId, esMozo, clienteId }) => {
    const [mensajes, setMensajes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const channelRef = useRef(null);
    const perfilesCacheRef = useRef({});  // 👈 Caché de perfiles

    useEffect(() => {
        if (!mesaId) return;

        const cargarHistorial = async () => {
            setCargando(true);
            const data = await obtenerMensajes(mesaId);
            setMensajes(data || []);

            // ✅ Guardar los perfiles en caché
            (data || []).forEach((msg) => {
                if (msg.perfiles && msg.remitente_id) {
                    perfilesCacheRef.current[msg.remitente_id] = msg.perfiles;
                }
            });

            setCargando(false);
        };

        cargarHistorial();
    }, [mesaId]);

    useEffect(() => {
        if (!mesaId) return;

        if (channelRef.current) {
            channelRef.current.unsubscribe();
        }

        const channel = suscribirMensajesMesa(mesaId, async (nuevoMsg) => {
            // ✅ 1. Verificar duplicado
            let yaExiste = false;
            setMensajes((prev) => {
                yaExiste = prev.some((m) => m.id === nuevoMsg.id);
                return prev;
            });

            if (yaExiste) return;

            // ✅ 2. Ver si el perfil está en caché
            let perfil = perfilesCacheRef.current[nuevoMsg.remitente_id];

            // ✅ 3. Si no está, buscarlo
            if (!perfil) {
                const { data } = await supabase
                    .from('perfiles')
                    .select('nombre, apellido, rol')
                    .eq('id', nuevoMsg.remitente_id)
                    .maybeSingle();

                perfil = data;
                perfilesCacheRef.current[nuevoMsg.remitente_id] = perfil;
            }

            const mensajeEnriquecido = {
                ...nuevoMsg,
                perfiles: perfil || null,
            };

            setMensajes((prev) => [...prev, mensajeEnriquecido]);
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