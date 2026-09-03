import { supabase } from "../lib/supabase";
import { sendPushNotificationAsync } from "./pushService";

export const asignarMesaACliente = async ({ registroId, clienteId, mesaNumero }) => {

    // Actualizar el estado a 'asignado' en la tabla lista_espera en Supabase
    const { error } = await supabase
        .from('lista_espera')
        .update({
            estado: 'asignado',
            mesa_numero: mesaNumero
        })
        .eq('id', registroId);

    if (error) {
        console.error('Error al asignar mesa en Supabase:', error.message);
        return { success: false, error: error.message };
    }

    //Enviar la notificacion al cliente
    if (clienteId) {
        await sendPushNotificationAsync({
            targetUserIds: [clienteId],
            title: '🍺 ¡Tu mesa está lista!',
            body: `El Metre te asignó la Mesa #${mesaNumero}. Podés tomar asiento en el salón.`,
            data: { mesaNumero }
        });
    }

    return { success: true };


}
