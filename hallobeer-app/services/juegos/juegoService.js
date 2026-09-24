import { supabase } from '../../lib/supabase';

/**
 * 🎮 juegoService.js — Servicios de Gamificación y Registro de Descuentos
 */

export const registrarResultadoJuego = async ({ pedidoId, juego, gano, porcentaje, isAnon = false }) => {
  try {
    if (isAnon) {
      return { ok: false, error: 'Los clientes anónimos no pueden acceder a descuentos.' };
    }

    if (!pedidoId) {
      return { ok: false, error: 'Falta ID de pedido.' };
    }

    const ahora = new Date().toISOString();
    const descuentoOtorgado = gano ? (porcentaje || 0) : 0;

    // Verificar si el pedido ya solicitó la cuenta o está pagado
    const { data: pedidoPrev } = await supabase
      .from('pedidos')
      .select('estado')
      .eq('id', pedidoId)
      .maybeSingle();

    if (pedidoPrev && ['pago_solicitado', 'pagado'].includes(pedidoPrev.estado)) {
      return { ok: false, error: 'Pediste la cuenta. Ya no se pueden aplicar descuentos a este pedido.' };
    }

    const { data, error } = await supabase
      .from('pedidos')
      .update({
        descuento_jugado_at: ahora,
        descuento_ganado: !!gano,
        descuento_porcentaje: descuentoOtorgado,
        descuento_juego: juego || null,
      })
      .eq('id', pedidoId)
      .select()
      .single();

    if (error) {
      console.error('Error al registrar resultado del juego en Supabase:', error.message);
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      descuento_porcentaje: data?.descuento_porcentaje ?? descuentoOtorgado,
      descuento_juego: data?.descuento_juego ?? juego,
      gano: data?.descuento_ganado ?? gano,
      descuento_jugado_at: data?.descuento_jugado_at ?? ahora,
    };
  } catch (err) {
    console.error('Error en registrarResultadoJuego:', err.message);
    return { ok: false, error: err.message };
  }
};
