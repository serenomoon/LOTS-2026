import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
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

export const registrarNotificacionesPushAsync = async (userId, isAnon = false) => {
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
      console.log('No se concedieron los permisos para notificaciones push');
      return null;
    }
  } catch (permErr) {
    console.warn('Permisos de notificaciones:', permErr.message);
  }

  let pushToken = null;
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId,
    });
    pushToken = tokenData.data;
  } catch (pushErr) {
    console.warn('Push Notifications remotas en dev:', pushErr.message);
    pushToken = `ExponentPushToken[dev-expo-go-${userId.slice(0, 8)}]`;
  }

  if (!pushToken) return null;

  // 1. Desvincular este token físico si estaba asignado a otro usuario previo
  await supabase
    .from('perfiles')
    .update({ push_token: null })
    .eq('push_token', pushToken);

  // 2. Vincular el token al usuario actual en la tabla perfiles
  const { error } = await supabase
    .from('perfiles')
    .update({ push_token: pushToken })
    .eq('id', userId);

  if (error) {
    console.error('Error al guardar el token en Supabase:', error.message);
    return null;
  }

  return pushToken;
};

export const desregistrarTokenPushAsync = async (pushToken) => {
  if (!pushToken) return;

  const { error } = await supabase
    .from('perfiles')
    .update({ push_token: null })
    .eq('push_token', pushToken);

  if (error) {
    console.error('Error al borrar el token en Supabase:', error.message);
    return null;
  }
};

export const enviarNotificacionPushAsync = async ({ targetUserIds = [], targetRole = null, title, body, data = {} }) => {
  try {
    let pushTokens = [];
    let userIds = [];

    // 1. Si mandamos a usuarios específicos
    if (targetUserIds.length > 0) {
      const { data: perfiles } = await supabase
        .from('perfiles')
        .select('id, push_token')
        .in('id', targetUserIds);

      if (perfiles) {
        userIds = perfiles.map(p => p.id);
        pushTokens = perfiles.map(p => p.push_token).filter(Boolean);
      }

      // 2. Si mandamos a todos los de uno o varios roles específicos (ej: 'mozo', ['dueno', 'supervisor'])
    } else if (targetRole) {
      const rolesArray = Array.isArray(targetRole) ? targetRole : [targetRole];
      const { data: perfiles } = await supabase
        .from('perfiles')
        .select('id, push_token')
        .in('rol', rolesArray);

      if (perfiles) {
        userIds = perfiles.map(p => p.id);
        pushTokens = perfiles.map(p => p.push_token).filter(Boolean);
      }
    }

    // Guardar notificación en la tabla 'notificaciones' para historial y Realtime
    if (userIds.length > 0) {
      const notificacionesAGuardar = userIds.map(uid => ({
        usuario_id: uid,
        titulo: title,
        mensaje: body,
        tipo: data.type || 'pedido',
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

    // Filtrar tokens reales de Expo
    const validPushTokens = pushTokens.filter(t => typeof t === 'string' && t.startsWith('ExponentPushToken['));

    if (validPushTokens.length === 0) {
      console.log(`ℹ️ Notificación guardada en BD para ${targetRole || 'destinatarios'}, pero no hay tokens push remotos válidos activos.`);
      return true;
    }

    const messages = validPushTokens.map(token => ({
      to: token,
      sound: 'default',
      title: title,
      body: body,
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
    console.log('✅ Resultado envío Expo Push:', resResult);
    return response.ok;
  } catch (error) {
    console.warn('No se pudo enviar la notificación push:', error?.message || error);
    return false;
  }
};

