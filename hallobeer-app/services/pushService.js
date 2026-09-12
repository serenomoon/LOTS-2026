/**
 * 🔔 pushService.js — Servicio de Notificaciones Push para HalloBeer (Expo + Supabase)
 * 
 * 📌 EJEMPLOS RÁPIDOS DE USO:
 * 
 * 1. Registrar Token al Iniciar Sesión (Automático en useAuth.js):
 *    await registerForPushNotificationsAsync(user.id);
 * 
 * 2. Desregistrar Token al Cerrar Sesión (Automático en useAuth.js):
 *    await unregisterPushTokenAsync(storedPushToken);
 * 
 * 3. Enviar Notificación Push a un Rol Completo (ej: Cocineros):
 *    await sendPushNotificationAsync({
 *      targetRole: 'cocinero',
 *      title: '🍳 ¡Nuevo pedido!',
 *      body: 'La Mesa #4 envió una comanda con platos.',
 *      data: { mesaId: 4, pedidoId: 'uuid...' }
 *    });
 * 
 * 4. Enviar Notificación Push a Usuarios Específicos por ID (ej: Cliente):
 *    await sendPushNotificationAsync({
 *      targetUserIds: ['uuid-del-cliente'],
 *      title: '🍺 ¡Mesa Asignada!',
 *      body: 'Tu mesa #2 está lista. Podés tomar asiento.',
 *      data: { mesaNumero: 2 }
 *    });
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { supabase } from '../lib/supabase';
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


export const registerForPushNotificationsAsync = async (userId, isAnon = false) => {
    //Verificar si el dispositivo es un celular/tablet
    if (!Device.isDevice) {
        console.log("El usuario no está usando un dispositivo móvil");
        return null
    }

    try {
        //Si el SO es android se fija el canal default
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
            });
        }

        //Obtener el estado actual de los permisos
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        //Pedir permisos si todavía no los otorgó
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        //Verificar si rechazó los permisos
        if (finalStatus !== 'granted') {
            console.log('No se concedieron los permisos para notificaciones push');
            return null;
        }
    } catch (permErr) {
        console.warn('Permisos de notificaciones no disponibles en Expo Go (SDK 53+):', permErr.message);
    }

    //Obtener el token del dispositivo, asignado por Google o Apple (Expo)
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

    //Armar el payload
    const payload = isAnon
        ? { cliente_anonimo_id: userId, push_token: pushToken, dispositivo: Platform.OS }
        : { perfil_id: userId, push_token: pushToken, dispositivo: Platform.OS };

    //Guardar en supabase. upsert es método de supabase donde verifica si no existe el user y el token, lo crea. En caso contrario, lo actualiza
    const { error } = await supabase
        .from('user_push_tokens')
        .upsert(payload, {
            onConflict: isAnon ? 'cliente_anonimo_id, push_token' : 'perfil_id, push_token',
        });

    if (error) {
        console.error('Error al guardar el token en Supabase:', error.message);
        return null;
    }

    return pushToken;
}

export const unregisterPushTokenAsync = async (pushToken) => {

    if (!pushToken) {
        return
    }

    const { error } = await supabase
        .from('user_push_tokens')
        .delete()
        .eq('push_token', pushToken);

    if (error) {
        console.error('Error al borrar el token en Supabase:', error.message);
        return null;
    }
}

export const sendPushNotificationAsync = async ({ targetUserIds = [], targetRole = null, title, body, data = {} }) => {
    try {
        let pushTokens = [];

        //Buscar los tokens en DB si nos enviaron IDS
        if (targetUserIds.length > 0) {
            const { data } = await supabase
                .from('user_push_tokens')
                .select('push_token')
                .or(`perfil_id.in.(${targetUserIds.join(',')}),cliente_anonimo_id.in.(${targetUserIds.join(',')})`);

            if (data) pushTokens = data.map(item => item.push_token);
        }

        //Buscar los tokens en DB si nos enviaron ROLES
        else if (targetRole) {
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

    const messages = pushTokens.map(token => ({
        to: token,
        sound: 'default',
        title: title,
        body: body,
        data: data,
    }));

    try {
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
    } catch (e) {
        console.error('Error al enviar notificaciones push:', e.message);
        return false;
    }

}

