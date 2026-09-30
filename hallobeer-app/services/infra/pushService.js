import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from '../../lib/supabase';
import Constants from 'expo-constants';

// Configurar comportamiento de notificaciones en primer plano (Foreground)
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch (e) {
  console.warn('Notifications.setNotificationHandler no soportado en Expo Go:', e.message);
}

/**
 * 📲 Registrar token de notificación Push en Supabase
 * Desvincula el token de cualquier otro usuario previo antes de asignarlo al nuevo usuario.
 */
export const registrarNotificacionesPushAsync = async (userId) => {
  if (!userId) return null;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        sound: 'notification.wav',
        enableVibrate: true,
        showBadge: true,
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('ℹ️ Permisos de notificaciones push no concedidos');
      return null;
    }
  } catch (permErr) {
    console.warn('⚠️ Error al verificar permisos de notificaciones:', permErr.message);
  }

  let pushToken = null;
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId,
    });
    pushToken = tokenData.data;
  } catch (pushErr) {
    console.warn('ℹ️ Push Notifications remotas en modo dev / emulador:', pushErr.message);
    pushToken = `ExponentPushToken[dev-expo-go-${userId.slice(0, 8)}]`;
  }

  if (!pushToken) return null;

  try {
    // 1. Desvincular el token de cualquier perfil anterior
    await supabase
      .from('perfiles')
      .update({ push_token: null })
      .eq('push_token', pushToken);

    // 2. Asignar el token al usuario actual
    const { error } = await supabase
      .from('perfiles')
      .update({ push_token: pushToken })
      .eq('id', userId);

    if (error) {
      console.error('❌ Error guardando push_token en Supabase:', error.message);
      return null;
    }

    return pushToken;
  } catch (dbErr) {
    console.error('❌ Excepción al registrar push_token:', dbErr.message);
    return null;
  }
};

/**
 * 🧹 Desregistrar token de notificación Push en Supabase al cerrar sesión
 */
export const desregistrarTokenPushAsync = async (pushToken, userId = null) => {
  try {
    if (userId) {
      await supabase
        .from('perfiles')
        .update({ push_token: null })
        .eq('id', userId);
    }

    if (pushToken) {
      await supabase
        .from('perfiles')
        .update({ push_token: null })
        .eq('push_token', pushToken);
    }
    return true;
  } catch (error) {
    console.error('❌ Error al desregistrar token en Supabase:', error.message);
    return false;
  }
};

/**
 * 🚀 Enviar Notificación Push y guardar historial en Supabase
 * Acepta targetUserIds, targetRole o destinatarios. Deduplica tokens con Set.
 */
export const enviarNotificacionPushAsync = async ({
  targetUserIds = [],
  targetRole = null,
  destinatarios = null,
  title,
  body,
  mensaje = null,
  data = {},
}) => {
  const notifTitle = title || 'HalloBeer';
  const notifBody = body || mensaje || 'Nueva notificación';

  try {
    let pushTokens = [];
    let userIds = [...targetUserIds];

    let rolesToQuery = [];
    if (targetRole) {
      rolesToQuery = Array.isArray(targetRole) ? targetRole : [targetRole];
    } else if (destinatarios && Array.isArray(destinatarios)) {
      destinatarios.forEach(d => {
        if (d === 'cliente') {
          if (data.clienteId && !userIds.includes(data.clienteId)) {
            userIds.push(data.clienteId);
          } else if (!data.clienteId) {
            rolesToQuery.push('cliente');
          }
        } else {
          rolesToQuery.push(d);
        }
      });
    }

    // 2. Si buscamos por usuarios específicos
    if (userIds.length > 0) {
      const { data: perfiles } = await supabase
        .from('perfiles')
        .select('id, push_token')
        .in('id', userIds);

      if (perfiles) {
        pushTokens.push(...perfiles.map(p => p.push_token).filter(Boolean));
      }
    }

    // Sanitizar y mapear roles al ENUM 'user_rol' de PostgreSQL ('cliente','cocinero','mozo','bartender','admin','metre')
    const ROLES_ENUM_VALIDOS = ['cliente', 'cocinero', 'mozo', 'bartender', 'admin', 'metre'];
    const rolesSanitizados = Array.from(new Set(
      rolesToQuery
        .map(r => (r === 'supervisor' || r === 'dueno') ? 'admin' : r)
        .filter(r => ROLES_ENUM_VALIDOS.includes(r))
    ));

    // 3. Si buscamos por roles
    if (rolesSanitizados.length > 0) {
      const { data: perfiles } = await supabase
        .from('perfiles')
        .select('id, push_token')
        .in('rol', rolesSanitizados);

      if (perfiles) {
        const roleUserIds = perfiles.map(p => p.id);
        const roleTokens = perfiles.map(p => p.push_token).filter(Boolean);

        userIds.push(...roleUserIds);
        pushTokens.push(...roleTokens);
      }
    }

    // 4. Deduplicar IDs de usuario para historial BD
    const uniqueUserIds = Array.from(new Set(userIds));

    // Guardar en la tabla 'notificaciones' para el historial in-app
    if (uniqueUserIds.length > 0) {
      const notificacionesAGuardar = uniqueUserIds.map(uid => ({
        usuario_id: uid,
        titulo: notifTitle,
        mensaje: notifBody,
        tipo: data.type || 'general',
        data: data,
        leida: false,
      }));

      const { error: dbError } = await supabase
        .from('notificaciones')
        .insert(notificacionesAGuardar);

      if (dbError) {
        console.warn('⚠️ Error guardando notificación en BD:', dbError.message);
      }
    }

    // 5. DEDUPLICAR TOKENS PUSH para evitar envíos dobles al mismo hardware
    const validPushTokens = Array.from(new Set(
      pushTokens.filter(t => typeof t === 'string' && t.startsWith('ExponentPushToken['))
    ));

    if (validPushTokens.length === 0) {
      console.log(`ℹ️ Notificación guardada en BD para ${uniqueUserIds.length} usuario(s), sin tokens Push remotos activos.`);
      return true;
    }

    const messages = validPushTokens.map(token => ({
      to: token,
      sound: 'default',
      title: notifTitle,
      body: notifBody,
      data: data,
      priority: 'high',
      channelId: 'default',
    }));

    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    const resResult = await response.json();
    console.log(`✅ Expo Push enviado a ${validPushTokens.length} dispositivo(s) único(s):`, resResult);
    return response.ok;
  } catch (error) {
    console.warn('❌ Error al enviar notificación Push:', error?.message || error);
    return false;
  }
};

/**
 * 📢 Alias de retrocompatibilidad unificados
 */
export const enviarNotificacion = enviarNotificacionPushAsync;

export const notificarAsignacionMesa = async ({
  clienteId,
  clienteNombre,
  mesaNumero,
  mesaId,
}) => {
  try {
    await enviarNotificacionPushAsync({
      destinatarios: ['cliente'],
      title: '¡Mesa Asignada!',
      body: `Hola ${clienteNombre || 'cliente'}, se te ha asignado la Mesa #${mesaNumero}. ¡Buen provecho!`,
      data: {
        type: 'mesa_asignada',
        mesaId: mesaId,
        mesaNumero: mesaNumero,
        clienteId: clienteId,
        screen: 'menu',
      },
    });

    return { success: true };
  } catch (error) {
    console.error('❌ Error en notificarAsignacionMesa:', error);
    return { success: false, error: error.message };
  }
};

