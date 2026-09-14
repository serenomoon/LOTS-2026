import { supabase } from "../../lib/supabase";
import { uploadPlatoPhoto } from "../storage/storageService";

export const checkProductExists = async (nombre) => {
    try {
        const { data, error } = await supabase
            .from("productos")
            .select("id")
            .ilike("nombre", nombre);

        if (error) throw error;

        return data && data.length > 0;
    } catch (error) {
        console.error("Error verificando existencia del producto:", error.message);
        return true; 
    }
};

export const registerProduct = async (productData) => {
    try {
        const nombre = productData.nombre;
        const descripcion = productData.descripcion;
        const tiempo = productData.tiempo || productData.tiempoElaboracion;
        const precio = productData.precio;
        const fotos = productData.fotos || productData.fotoUris;
        const tipo = productData.tipo || "plato";

        if (!nombre || !descripcion || !tiempo || !precio || !fotos) {
            throw new Error("Todos los campos son obligatorios");
        }

        if (fotos.length === 0) {
            throw new Error("Se requiere al menos 1 foto del producto");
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
            tipo: tipo
        });

        if (insertError) {
            throw insertError;
        }

        return { ok: true };

    } catch (error) {
        return { ok: false, error: error.message };
    }
};

export const getProducts = async () => {
    try {
        const { data, error } = await supabase
            .from("productos")
            .select("*");

        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Error obteniendo productos:", error.message);
        return [];
    }
};

// Aliases para retrocompatibilidad
export const checkPlatoExists = checkProductExists;
export const registerPlato = registerProduct;
