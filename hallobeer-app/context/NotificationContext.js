import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/auth/useAuth';
import {
  obtenerNotificaciones,
  contarNoLeidas,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion,
} from '@/services';

import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import { createAudioPlayer } from 'expo-audio';
import Constants from 'expo-constants';

let notifAudioPlayer = null;
try {
  notifAudioPlayer = createAudioPlayer(require('../assets/sounds/notification.wav'));
} catch (e) {
  console.warn('Player audio notificaciones no inicializado:', e?.message || e);
}

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notificaciones, setNotificaciones] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [loading, setLoading] = useState(true);

  const channelRef = useRef(null);
  const isSubscribedRef = useRef(false);

  // ✅ Cargar datos
  const cargar = useCallback(async () => {
    if (!user?.id) {
      setNotificaciones([]);
      setNoLeidas(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [resultNotifs, resultCount] = await Promise.all([
        obtenerNotificaciones(user.id),
        contarNoLeidas(user.id),
      ]);

      if (resultNotifs.ok) setNotificaciones(resultNotifs.data);
      if (resultCount.ok) setNoLeidas(resultCount.count);
    } catch (error) {
      console.error('❌ Error cargando notificaciones:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // ✅ Suscripción realtime (una sola global)
  useEffect(() => {
    if (!user?.id) return;
    if (isSubscribedRef.current) return;

    isSubscribedRef.current = true;
    const channelName = `notificaciones_global_${user.id}_${Date.now()}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notificaciones',
        },
        (payload) => {
          // ✅ Filtrar en cliente (más confiable que el filter del server)
          if (payload.new?.usuario_id === user.id) {
            // console.log('🔔 Nueva notificación recibida');
            setNotificaciones(prev => [payload.new, ...prev]);
            setNoLeidas(prev => prev + 1);

            // 1. Reproducción de sonido inmediato de notificación
            try {
              if (notifAudioPlayer) {
                notifAudioPlayer.seekTo(0);
                notifAudioPlayer.play();
              }
            } catch (audioErr) {
              console.warn('⚠️ Error al reproducir audio de notificación:', audioErr?.message || audioErr);
            }

            // 2. Vibración háptica
            try {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (hapticErr) {
              // Haptics no disponible en algunas plataformas
            }

            // 3. Mostrar banner de notificación local (solo si no estamos en Expo Go)
            // Si estamos en la app compilada (standalone), el push remoto puede fallar si no hay FCM configurado, 
            // así que garantizamos que al menos vea la notificación local mientras tenga la app abierta.
            const isExpoGo = Constants.appOwnership === 'expo';
            if (!isExpoGo) {
              Notifications.scheduleNotificationAsync({
                content: {
                  title: payload.new.titulo || 'HalloBeer',
                  body: payload.new.mensaje || 'Nueva notificación',
                  data: payload.new.data || {},
                  sound: 'default',
                },
                trigger: null, // Mostrar inmediatamente
              }).catch(err => console.warn('Error al mostrar notificación local:', err));
            }
          }
        }
      )
      .subscribe((status, err) => {
        if (status === 'SUBSCRIBED') console.log('✅ Realtime notificaciones activo');
        if (status === 'CHANNEL_ERROR') {
          console.warn('⚠️ Transport realtime no disponible temporalmente:', err?.message || err);
          isSubscribedRef.current = false;
        }
        if (status === 'CLOSED') isSubscribedRef.current = false;
      });

    channelRef.current = channel;

    return () => {
      isSubscribedRef.current = false;
      if (channelRef.current) {
        const ch = channelRef.current;
        channelRef.current = null;
        supabase.removeChannel(ch).catch(() => { });
      }
    };
  }, [user?.id]);

  // ✅ Acciones (actualizan estado local + BD)
  const handleMarcarLeida = async (id) => {
    // Actualizar UI primero (optimistic update)
    setNotificaciones(prev =>
      prev.map(n => n.id === id ? { ...n, leida: true } : n)
    );
    setNoLeidas(prev => Math.max(0, prev - 1));

    // Luego BD
    await marcarComoLeida(id);
  };

  const handleMarcarTodas = async () => {
    if (!user?.id) return;

    setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
    setNoLeidas(0);

    await marcarTodasComoLeidas(user.id);
  };

  const handleEliminar = async (id) => {
    // ✅ Verificar si estaba sin leer para restar
    const notif = notificaciones.find(n => n.id === id);
    const eraNoLeida = notif && !notif.leida;

    setNotificaciones(prev => prev.filter(n => n.id !== id));
    if (eraNoLeida) setNoLeidas(prev => Math.max(0, prev - 1));

    await eliminarNotificacion(id);
  };

  return (
    <NotificationContext.Provider value={{
      notificaciones,
      noLeidas,
      loading,
      refetch: cargar,
      handleMarcarLeida,
      handleMarcarTodas,
      handleEliminar,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotificaciones = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificaciones debe usarse dentro de NotificationProvider');
  }
  return context;
};