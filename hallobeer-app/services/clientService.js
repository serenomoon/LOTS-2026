import { supabase } from "../lib/supabase";
import { uploadEmployeePhoto } from "./storageService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { enviarNotificacion } from "./notificationService";

export const CLIENT_REGISTRATION_IN_PROGRESS = "client_registration_in_progress";

export const registerClient = async (clientData) => {
    try {
        const {
            email,
            password,
            firstName,
            lastName,
            dni,
            cuil,
            rol = "cliente",
            photoUri,
        } = clientData;

        if (!email || !password || !firstName || !lastName || !dni || !cuil || !photoUri) {
            throw new Error("Todos los campos son obligatorios");
        }

        if (password.length < 6) {
            throw new Error("La contraseña debe tener al menos 6 caracteres");
        }

        await AsyncStorage.setItem(CLIENT_REGISTRATION_IN_PROGRESS, "true");

        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) {
            throw authError;
        }

        const userId = authData.user?.id;

        if (!userId || !authData.session) {
            throw new Error(
                "No se pudo iniciar la sesión. Desactiva la confirmación de email en Supabase para completar el registro."
            );
        }

        const photoResult = await uploadEmployeePhoto(photoUri, dni);

        if (!photoResult.ok) {
            throw new Error(photoResult.error || "Error al subir la foto del cliente");
        }

        const { error: profileError } = await supabase.from("perfiles").insert({
            id: userId,
            nombre: firstName,
            apellido: lastName,
            dni: dni,
            cuil: cuil,
            foto_url: photoResult.url,
            rol: "cliente",
            estado: "pendiente",
        });

        if (profileError) {
            throw profileError;
        }

        // Como enviar notificacion y a quien:
        await enviarNotificacion({
            destinatarios: ["admin"],
            titulo: "📋 Nuevo Cliente Registrado",
            mensaje: `${firstName} ${lastName} (DNI: ${dni}) está pendiente de aprobación.`,
        });

        await supabase.auth.signOut();

        return {
            ok: true, data: {
                id: userId,
                email,
                nombre: firstName,
                apellido: lastName,
                rol: "cliente"
            },
        }

    } catch (error) {
        return { ok: false, error: error.message };
    } finally {
        await AsyncStorage.removeItem(CLIENT_REGISTRATION_IN_PROGRESS);
    }
};

export const obtenerClientesPendientes = async () => {
    try {
        const { data, error } = await supabase
            .from('perfiles')
            .select('*')
            .eq('rol', 'cliente')
            .eq('estado', 'pendiente');

        if (error) throw error;

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
}

export const aprobarCliente = async (clienteId) => {
    try {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ estado: 'aprobado' })
            .eq('id', clienteId)
            .select();
        if (error) throw error;

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
}

export const rechazarCliente = async (clienteId) => {
    try {
        const { data, error } = await supabase
            .from('perfiles')
            .update({ estado: 'rechazado' })
            .eq('id', clienteId)
            .select();

        if (error) throw error;

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
};