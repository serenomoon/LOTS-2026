// components/juegos/CazadorFantasmas/logic.js

// Personajes de Halloween
const PERSONAJES = {
  FANTASMA: { emoji: '👻', nombre: 'Fantasma', puntos: 10, esBueno: true },
  CALABAZA: { emoji: '🎃', nombre: 'Calabaza', puntos: -3, esBueno: false },
  MURCIELAGO: { emoji: '🦇', nombre: 'Murciélago', puntos: -2, esBueno: false },
  BRUJA: { emoji: '🧙‍♀️', nombre: 'Bruja', puntos: 8, esBueno: true },
  CALAVERA: { emoji: '💀', nombre: 'Calavera', puntos: -2, esBueno: false },
};

const CONFIG = {
  COLUMNAS: 4,
  FILAS: 3,
  TIEMPO_JUEGO: 20,
  INTERVALO_APARICION: 600,
  TIEMPO_VISIBLE: 1200,
};

const crearTablero = (filas = CONFIG.FILAS, columnas = CONFIG.COLUMNAS) => {
  const total = filas * columnas;
  return Array(total).fill(null);
};

const generarPersonajeAleatorio = () => {
  const rand = Math.random();
  if (rand < 0.7) return PERSONAJES.FANTASMA;
  if (rand < 0.85) return PERSONAJES.CALABAZA;
  return PERSONAJES.MURCIELAGO;
};

// ✅ Umbrales ajustados para que sea más fácil ganar
const calcularResultado = (puntos) => {
  let descuento = 0;
  let mensaje = '';
  let nivel = '';
  
  if (puntos >= 50) {
    descuento = 25;
    nivel = '🌟🌟🌟';
    mensaje = '🎃 ¡Cazador legendario! 25% de descuento';
  } else if (puntos >= 35) {
    descuento = 20;
    nivel = '🌟🌟';
    mensaje = '👻 ¡Excelente cazador! 20% de descuento';
  } else if (puntos >= 22) {
    descuento = 15;
    nivel = '🌟';
    mensaje = '🎃 ¡Buen trabajo! 15% de descuento';
  } else if (puntos >= 12) {
    descuento = 10;
    mensaje = '🧹 Buen intento. 10% de descuento';
  } else if (puntos >= 5) {
    descuento = 5;
    mensaje = '🧛 Sigue practicando. 5% de descuento';
  } else {
    descuento = 0;
    mensaje = '💀 Los fantasmas te atraparon. ¡Sigue participando!';
  }
  
  return {
    puntos,
    descuento,
    mensaje,
    nivel,
  };
};

const getEmoji = (personaje) => {
  return personaje ? personaje.emoji : null;
};

export {
  PERSONAJES,
  CONFIG,
  crearTablero,
  generarPersonajeAleatorio,
  calcularResultado,
  getEmoji,
};