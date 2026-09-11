import { supabase } from "../lib/supabase";
import { uploadEmployeePhoto } from "./storageService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { enviarNotificacion, enviarNotificacionDirecta } from "./notificationService";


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
            keepSession = false, // 👈 Nuevo flag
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
            email: email,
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

        await enviarNotificacion({
            destinatarios: ["admin"],
            titulo: "📋 Nuevo Cliente Registrado",
            mensaje: `${firstName} ${lastName} (DNI: ${dni}) está pendiente de aprobación.`,
        });

        // 👇 Solo cerrar sesión si NO se solicita mantener la sesión
        if (!keepSession) {
            await supabase.auth.signOut();
        }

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

        const cliente = data[0];

        // 1. Notificación Push
        if (cliente?.push_token) {
            await enviarNotificacionDirecta(
                cliente.push_token,
                '¡Cuenta Aprobada!',
                `Hola ${cliente.nombre}, tu cuenta en HalloBeer ha sido aprobada. ¡Ya podés ingresar!`
            );
        }

        // 2. Correo electrónico automático por Edge Function
        if (cliente?.email) {
            await supabase.functions.invoke('send-email', {
                body: {
                    email: cliente.email,
                    nombre: cliente.nombre || 'Cliente',
                    tipo: 'aprobado'
                }
            });
        }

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

        const cliente = data[0];

        // 1. Notificación Push
        if (cliente?.push_token) {
            await enviarNotificacionDirecta(
                cliente.push_token,
                'Solicitud de Registro Rechazada',
                `Hola ${cliente.nombre}, lamentamos informarte que tu solicitud de registro en HalloBeer ha sido rechazada.`
            );
        }

        // 2. Correo electrónico automático por Edge Function
        if (cliente?.email) {
            await supabase.functions.invoke('send-email', {
                body: {
                    email: cliente.email,
                    nombre: cliente.nombre || 'Cliente',
                    tipo: 'rechazado'
                }
            });
        }

        return { ok: true, data };

    } catch (error) {
        return { ok: false, error: error.message };
    }
};

// clientService.js - Modificar registerClientExpress
export const registerClientExpress = async (clientData) => {
    try {
        const {
            firstName,
            lastName,
            dni,
            email,
            rol = "cliente_express",
            keepSession = false, // 👈 Nuevo flag
        } = clientData;

        // Validaciones mínimas
        if (!firstName || !lastName) {
            throw new Error("Nombre y apellido son requeridos");
        }

        if (!dni) {
            throw new Error("El DNI es requerido");
        }

        // Verificar si el cliente ya existe por DNI
        const { data: existingClient, error: searchError } = await supabase
            .from('perfiles')
            .select('id, dni')
            .eq('dni', dni)
            .single();

        if (existingClient) {
            // Si ya existe, actualizar estado
            const { error: updateError } = await supabase
                .from('perfiles')
                .update({ 
                    estado: 'aprobado',
                    ultimo_acceso: new Date().toISOString()
                })
                .eq('id', existingClient.id);

            if (updateError) throw updateError;

            return {
                ok: true, 
                data: {
                    id: existingClient.id,
                    nombre: firstName,
                    apellido: lastName,
                    dni: dni,
                    existe: true
                },
                message: "Cliente ya existente, reactivado correctamente"
            };
        }

        // Generar CUIL automático
        const cuilGenerado = `20${dni}9`;
        
        // Generar contraseña automática
        const autoPassword = `Temp${dni.slice(-4)}${firstName.slice(0,2).toUpperCase()}`;

        // Crear email temporal si no se proporciona
        const emailTemp = email || `cliente_${dni}@local.temp`;

        // Crear usuario en auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: emailTemp,
            password: autoPassword,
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

        // Crear perfil del cliente express (sin foto)
        const { error: profileError } = await supabase.from("perfiles").insert({
            id: userId,
            nombre: firstName,
            apellido: lastName,
            dni: dni,
            cuil: cuilGenerado,
            foto_url: null,
            rol: "cliente",
            estado: "aprobado", // No requiere aprobación
        });

        if (profileError) {
            throw profileError;
        }

        // 👇 Solo cerrar sesión si NO se solicita mantener la sesión
        if (!keepSession) {
            await supabase.auth.signOut();
        }

        // Enviar notificación al administrador
        await enviarNotificacion({
            destinatarios: ["admin"],
            titulo: "📋 Nuevo Cliente Express",
            mensaje: `${firstName} ${lastName} (DNI: ${dni}) registrado por el metre.`,
        });

        return {
            ok: true,
            data: {
                id: userId,
                nombre: firstName,
                apellido: lastName,
                dni: dni,
                cuil: cuilGenerado,
                email: emailTemp,
                password: autoPassword,
                existe: false
            },
            message: "Cliente registrado exitosamente"
        };

    } catch (error) {
        console.error('❌ Error en registro express:', error);
        return { 
            ok: false, 
            error: error.message || "Error al registrar cliente express" 
        };
    }
};

export const agregarClienteAListaEspera = async (clienteId, comensales = 1) => {
    try {
        console.log('📝 Agregando a lista de espera:', { clienteId, comensales });
        
        // Verificar que el cliente existe
        const { data: cliente, error: clienteError } = await supabase
            .from('perfiles')
            .select('id, nombre, apellido, estado')
            .eq('id', clienteId)
            .single();

        if (clienteError) {
            console.error('❌ Error verificando cliente:', clienteError);
            throw clienteError;
        }
        
        if (!cliente) throw new Error("Cliente no encontrado");

        // Verificar que no está ya en lista de espera activa
        const { data: enEspera, error: esperaError } = await supabase
            .from('lista_espera')
            .select('id')
            .eq('cliente_registrado_id', clienteId)
            .eq('estado', 'esperando')
            .maybeSingle();

        if (enEspera) {
            return { 
                ok: false, 
                error: "El cliente ya está en la lista de espera" 
            };
        }

        // Agregar a lista de espera
        const { data, error } = await supabase
            .from('lista_espera')
            .insert({
                cliente_registrado_id: clienteId,
                comensales: comensales,
                estado: 'esperando',
                created_at: new Date().toISOString()
            })
            .select();

        if (error) {
            console.error('❌ Error insertando:', error);
            throw error;
        }

        console.log('✅ Cliente agregado a lista de espera:', data);
        return { ok: true, data };

    } catch (error) {
        console.error('❌ Error al agregar a lista de espera:', error);
        return { ok: false, error: error.message };
    }
};

// clientService.js - Agregar registerAnonymousClient
export const registerAnonymousClient = async (clientData) => {
    try {
        const {
            nombre,
            photoUri,
            keepSession = true, // Usualmente queremos que quede logueado
        } = clientData;

        if (!nombre) throw new Error("El nombre es requerido");
        if (!photoUri) throw new Error("La foto es requerida");

        // Generar credenciales temporales
        const tempId = Date.now();
        const emailTemp = `anon_${tempId}@anon.local`;
        const autoPassword = `Anon${tempId}`;

        // Importante: setear flag para que useAuth no intente auto-crear el perfil
        await AsyncStorage.setItem("client_registration_in_progress", "true");

        // Crear usuario en auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: emailTemp,
            password: autoPassword,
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

        // Subir foto (usamos timestamp en lugar de DNI)
        const photoResult = await uploadEmployeePhoto(photoUri, `anon_${tempId}`);

        if (!photoResult.ok) {
            throw new Error(photoResult.error || "Error al subir la foto del cliente anónimo");
        }

        // Crear perfil del cliente anónimo
        const { error: profileError } = await supabase.from("perfiles").insert({
            id: userId,
            nombre: nombre,
            apellido: "Anónimo", // Apellido por defecto
            dni: tempId.toString().slice(-8), // Generar DNI único para evitar choques
            cuil: `anon_${tempId}`, // Algo único
            foto_url: photoResult.url,
            rol: "cliente_anonimo",
            estado: "aprobado", // El enum es aprobado/pendiente/rechazado
        });

        if (profileError) {
            throw profileError;
        }

        if (!keepSession) {
            await supabase.auth.signOut();
        }

        return {
            ok: true,
            data: {
                id: userId,
                nombre: nombre,
                apellido: "Anónimo",
                rol: "cliente_anonimo",
                email: emailTemp,
                password: autoPassword,
            },
            message: "Cliente anónimo registrado exitosamente"
        };

    } catch (error) {
        console.error('❌ Error en registro anónimo:', error);
        return { 
            ok: false, 
            error: error.message || "Error al registrar cliente anónimo" 
        };
    } finally {
        await AsyncStorage.removeItem("client_registration_in_progress");
    }
};