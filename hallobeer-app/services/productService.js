import { supabase } from "../lib/supabase";
import { uploadPlatoPhoto } from "./storageService"; 


export const checkProductExists = async (nombre) => {
    try {
        const { data, error } = await supabase
            .from("productos")
            .select("id")
            .ilike("nombre", nombre);

        if (error) throw error;

    
        return data && data.length > 0;
    } catch (error) {
        console.error("Error verificando existencia del plato:", error.message);
        return true; 
    }
};

export const registerProduct = async (productData) => {
    try {
        const { nombre, descripcion, tiempo, precio, fotos } = productData;

        if (!nombre || !descripcion || !tiempo || !precio || !fotos) {
            throw new Error("Todos los campos son obligatorios");
        }

        if (fotos.length !== 3) {
            throw new Error("Se requieren exactamente 3 fotos");
        }

        const uploadPromises = fotos.map((fotoUri, index) => 
            uploadPlatoPhoto(fotoUri, nombre, index)
        );
        
        const photoResults = await Promise.all(uploadPromises);

        const failedUpload = photoResults.find(res => !res.ok);
        if (failedUpload) {
            throw new Error(failedUpload.error || "Error al subir una de las fotos");
        }

        const fotosUrls = photoResults.map(res => res.url);

        const { error: insertError } = await supabase.from("productos").insert({
            nombre: nombre,
            descripcion: descripcion,
            tiempo_estimado: parseInt(tiempo),
            precio: parseFloat(precio),
            imagenes: fotosUrls,
            tipo: "plato" || "bebida" // Arreglar esto según rol (cocinero = plato, cantinero = bebida)
        });

        if (insertError) {
            throw insertError;
        }

        return { ok: true };

    } catch (error) {
        return { ok: false, error: error.message };
    }
};