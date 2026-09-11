// // hooks/useNotificaciones.js
// import { useState, useEffect, useCallback, useRef } from 'react';
// import { supabase } from '@/lib/supabase';
// import { useAuth } from '@/hooks/useAuth';
// import {
//   obtenerNotificaciones,
//   contarNoLeidas,
//   marcarComoLeida,
//   marcarTodasComoLeidas,
//   eliminarNotificacion,
// } from '@/services/notificationHistoryService';

// export const useNotificaciones = () => {
//   const { user } = useAuth();
//   const [notificaciones, setNotificaciones] = useState([]);
//   const [noLeidas, setNoLeidas] = useState(0);
//   const [loading, setLoading] = useState(true);
  
//   // ✅ Mismos refs que usListaEspera
//   const channelRef = useRef(null);
//   const isSubscribedRef = useRef(false);

//   // ✅ Cargar datos (SIN realtime)
//   const cargar = useCallback(async () => {
//     if (!user?.id) {
//       setNotificaciones([]);
//       setNoLeidas(0);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     try {
//       const [resultNotifs, resultCount] = await Promise.all([
//         obtenerNotificaciones(user.id),
//         contarNoLeidas(user.id),
//       ]);

//       if (resultNotifs.ok) setNotificaciones(resultNotifs.data);
//       if (resultCount.ok) setNoLeidas(resultCount.count);
//     } catch (error) {
//       console.error('❌ Error cargando notificaciones:', error);
//     } finally {
//       setLoading(false);
//     }
//   }, [user?.id]);

//   // ✅ Cargar datos iniciales
//   useEffect(() => {
//     cargar();
//   }, [cargar]);

//   // ✅ Suscripción en tiempo real (independiente)
//   useEffect(() => {
//     if (!user?.id) {
//       console.log('⚠️ Sin usuario, no se suscribe a notificaciones');
//       return;
//     }

//     // ✅ Evitar doble suscripción
//     if (isSubscribedRef.current) {
//       console.log('⚠️ Ya hay una suscripción activa, saltando...');
//       return;
//     }

//     console.log('📡 Iniciando suscripción a notificaciones...');
//     isSubscribedRef.current = true;

//     // ✅ Canal con nombre único
//     const channelName = `notificaciones_${user.id}_${Date.now()}`;

//     const channel = supabase
//       .channel(channelName)
//       .on(
//         'postgres_changes',
//         {
//           event: 'INSERT',
//           schema: 'public',
//           table: 'notificaciones',
//           filter: `usuario_id=eq.${user.id}`,
//         },
//         (payload) => {
//           console.log('🔔 Nueva notificación:', payload);
//           setNotificaciones(prev => [payload.new, ...prev]);
//           setNoLeidas(prev => prev + 1);
//         }
//       )
//       .subscribe((status, err) => {
//         console.log('📡 Estado suscripción notificaciones:', status);
//         if (status === 'SUBSCRIBED') {
//           console.log('✅ Conectado a notificaciones en tiempo real');
//         }
//         if (status === 'CHANNEL_ERROR') {
//           console.error('❌ Error en canal:', err);
//           isSubscribedRef.current = false;
//         }
//         if (status === 'CLOSED') {
//           isSubscribedRef.current = false;
//         }
//       });

//     channelRef.current = channel;

//     return () => {
//       console.log('🧹 Limpiando suscripción de notificaciones');
//       isSubscribedRef.current = false;
      
//       if (channelRef.current) {
//         const channelToRemove = channelRef.current;
//         channelRef.current = null;
//         supabase.removeChannel(channelToRemove).catch((err) => {
//           console.log('⚠️ Error al remover canal:', err);
//         });
//       }
//     };
//   }, [user?.id]);

//   // ✅ Handlers
//   const handleMarcarLeida = async (id) => {
//     await marcarComoLeida(id);
//     setNotificaciones(prev =>
//       prev.map(n => n.id === id ? { ...n, leida: true } : n)
//     );
//     setNoLeidas(prev => Math.max(0, prev - 1));
//   };

//   const handleMarcarTodas = async () => {
//     if (!user?.id) return;
//     await marcarTodasComoLeidas(user.id);
//     setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
//     setNoLeidas(0);
//   };

//   const handleEliminar = async (id) => {
//     await eliminarNotificacion(id);
//     setNotificaciones(prev => prev.filter(n => n.id !== id));
//   };

//   return {
//     notificaciones,
//     noLeidas,
//     loading,
//     refetch: cargar,
//     handleMarcarLeida,
//     handleMarcarTodas,
//     handleEliminar,
//   };
// };