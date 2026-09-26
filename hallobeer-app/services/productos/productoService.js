import { supabase } from "../../lib/supabase";
import { subirFotoPlatoDB } from "../infra/storageService";

export const existeProducto = async (nombre) => {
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

export const registrarProducto = async (productData) => {
  try {
    const nombre = productData.nombre;
    const descripcion = productData.descripcion;
    const tiempo = productData.tiempo || productData.tiempoElaboracion;
    const precio = productData.precio;
    const fotos = productData.fotos || productData.fotoUris;
    const tipo = productData.tipo || "plato";
    const estado = productData.estado !== undefined ? productData.estado : true;

    if (!nombre || !descripcion || !tiempo || !precio || !fotos) {
      throw new Error("Todos los campos son obligatorios");
    }

    if (fotos.length === 0) {
      throw new Error("Se requiere al menos 1 foto del producto");
    }

    const uploadPromises = fotos.map((fotoUri, index) =>
      subirFotoPlatoDB(fotoUri, nombre, index)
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
      tipo: tipo,
      estado: estado
    });

    if (insertError) {
      throw insertError;
    }

    return { ok: true };

  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const obtenerProductos = async () => {
  try {
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .eq("estado", true);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error obteniendo productos:", error.message);
    return [];
  }
};

export const obtenerProductosPorTipo = async (tipo, soloActivos = false) => {
  try {
    let query = supabase
      .from("productos")
      .select("*")
      .eq("tipo", tipo);

    if (soloActivos) {
      query = query.eq("estado", true);
    }

    const { data, error } = await query.order("id", { ascending: false });

    if (error) throw error;
    return { ok: true, data: data || [] };
  } catch (error) {
    console.error(`Error obteniendo productos (${tipo}):`, error.message);
    return { ok: false, error: error.message, data: [] };
  }
};

export const cambiarEstadoProducto = async (id, nuevoEstado) => {
  try {
    const { error } = await supabase
      .from("productos")
      .update({ estado: nuevoEstado })
      .eq("id", id);

    if (error) throw error;
    return { ok: true };
  } catch (error) {
    console.error("Error al cambiar estado del producto:", error.message);
    return { ok: false, error: error.message };
  }
};

export const eliminarProducto = async (id) => {
  return cambiarEstadoProducto(id, false);
};


