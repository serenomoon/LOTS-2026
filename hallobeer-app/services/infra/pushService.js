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
  if (!Device.isDevice) {
    console.log("El usuario no está usando un dispositivo móvil");
    return null;
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        sound: 'notification.wav'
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
    console.warn('Permisos de notificaciones no disponibles en Expo Go (SDK 53+):', permErr.message);
  }

  let pushToken = null;
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId,
    });
    pushToken = tokenData.data;
  } catch (pushErr) {
    console.warn('Push Notifications remotas no disponibles en Expo Go (SDK 53+). Usando token de dev:', pushErr.message);
    pushToken = `ExponentPushToken[dev-expo-go-${userId.slice(0, 8)}]`;
  }

  const payload = isAnon
    ? { cliente_anonimo_id: userId, push_token: pushToken, dispositivo: Platform.OS }
    : { perfil_id: userId, push_token: pushToken, dispositivo: Platform.OS };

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

    if (targetUserIds.length > 0) {
      const { data } = await supabase
        .from('user_push_tokens')
        .select('push_token')
        .or(`perfil_id.in.(${targetUserIds.join(',')}),cliente_anonimo_id.in.(${targetUserIds.join(',')})`);

      if (data) pushTokens = data.map(item => item.push_token);
    } else if (targetRole) {
      const { data: perfiles } = await supabase
        .from('perfiles')
        .select('id')
        .eq('rol', targetRole);

      if (perfiles && perfiles.length > 0) {
        const ids = perfiles.map(p => p.id);
        const { data } = await supabase
          .from('user_push_tokens')
          .select('push_token')
          .in('perfil_id', ids);

        if (data) pushTokens = data.map(item => item.push_token);
      }
    }

    if (pushTokens.length === 0) {
      console.log('No se encontraron tokens para los destinatarios.');
      return false;
    }

    const messages = pushTokens.map(token => ({
      to: token,
      sound: 'default',
      title: title,
      body: body,
      data: data,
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

    return response.ok;
  } catch (error) {
    console.warn('No se pudo enviar la notificación push:', error?.message || error);
    return false;
  }
};
