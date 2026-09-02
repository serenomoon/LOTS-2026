import { supabase } from "../lib/supabase";
import { supabaseAdmin } from "../lib/supabaseAdmin";
import { uploadEmployeePhoto } from "./storageService";

export const registerEmployee = async (employeeData) => {
    try {
        const {
            email,
            password,
            firstName,
            lastName,
            dni,
            cuil,
            role,
            photoUri,
        } = employeeData;

        if (!email || !password || !firstName || !lastName || !dni || !cuil || !role || !photoUri) {
            throw new Error("Todos los campos son obligatorios");
        }

        if (password.length < 6) {
            throw new Error("La contraseña debe tener al menos 6 caracteres");
        }

        const validRoles = ["cocinero", "bartender", "mozo", "metre"];

        if (!validRoles.includes(role)) {
            throw new Error("El rol seleccionado no es válido");
        }

        const photoResult = await uploadEmployeePhoto(photoUri, dni);

        if (!photoResult.ok) {
            throw new Error(photoResult.error || "Error al subir la foto del empleado");
        }

        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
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
            rol: role,
            estado: "aprobado", // Los empleados se activan de inmediato
        });

        if (profileError) {
            throw profileError;
        }

        return { ok: true, data: {
            id: userId,
            email,
            nombre: firstName,
            apellido: lastName,
            rol: role
        },
    }



    } catch (error) {
    return { ok: false, error: error.message };
}
};
