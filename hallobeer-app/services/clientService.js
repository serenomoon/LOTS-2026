import { supabase } from "../lib/supabase";
import { uploadEmployeePhoto } from "./storageService";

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

        const photoResult = await uploadEmployeePhoto(photoUri, dni);

        if (!photoResult.ok) {
            throw new Error(photoResult.error || "Error al subir la foto del cliente");
        }

        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });


        if (authError) {
            throw authError;
        }

        const userId = authData.user?.id;

        const { error: profileError } = await supabase.from("perfiles").insert({
            id: userId,
            nombre: firstName,
            apellido: lastName,
            dni: dni,
            cuil: cuil,
            foto_url: photoResult.url,
            rol: "cliente",
            estado: "pendiente", // Los clientes necesitan aprobación del admin para poder loguearse
        });

        if (profileError) {
            throw profileError;
        }

        return { ok: true, data: {
            id: userId,
            email,
            nombre: firstName,
            apellido: lastName,
            rol: "cliente"
        },
    }



    } catch (error) {
    return { ok: false, error: error.message };
}
};
