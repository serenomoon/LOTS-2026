// components/juegos/Memory/logic.js

// Crear un conjunto de emojis para las cartas (todos relacionados con comida/bebidas)
const EMOJIS = [
  '🍔', // Hamburguesa
  '🍕', // Pizza
  '🍺', // Cerveza
  '🍷', // Vino
  '🍦', // Helado
  '🍣', // Sushi
  '🍩', // Donut
  '🥩', // Carne
  '🌮', // Taco
  '🍰', // Torta
  '☕', // Café
  '🍹', // Trago
  '🥗', // Ensalada
  '🍝', // Pasta
  '🧀', // Queso
  '🥓', // Panceta
];

// Configuración del juego
const CONFIG = {
  PARES: 6, // Número de pares (6 = 12 cartas en total)
  TIEMPO_LIMITE: 30, // Segundos para completar
};

// Crear un nuevo tablero
const crearTablero = (pares = CONFIG.PARES) => {
  // Seleccionar emojis aleatorios
  const emojisSeleccionados = EMOJIS
    .sort(() => Math.random() - 0.5)
    .slice(0, pares);
  
  // Crear pares y mezclar
  const cartas = [...emojisSeleccionados, ...emojisSeleccionados]
    .map((emoji, index) => ({
      id: index,
      emoji: emoji,
      estaVolteada: false,
      encontrada: false,
    }))
    .sort(() => Math.random() - 0.5);
  
  return cartas;
};

// Verificar si todas las cartas fueron encontradas
const verificarVictoria = (cartas) => {
  return cartas.every(carta => carta.encontrada === true);
};

// Calcular puntaje y descuento según el rendimiento
const calcularResultado = (paresEncontrados, paresTotales, tiempoUsado, tiempoLimite) => {
  const porcentaje = (paresEncontrados / paresTotales) * 100;
  const tiempoPorcentaje = (tiempoLimite - tiempoUsado) / tiempoLimite;
  
  // Puntuación combinada: 70% pares + 30% tiempo
  const puntaje = (porcentaje * 0.7) + (tiempoPorcentaje * 100 * 0.3);
  
  let descuento = 0;
  let mensaje = '';
  let nivel = '';
  
  if (paresEncontrados === paresTotales) {
    if (tiempoUsado <= tiempoLimite * 0.5) {
      descuento = 25;
      nivel = '🌟🌟🌟';
      mensaje = '🎉 ¡Increíble! Encontraste todos los pares muy rápido. 25% de descuento';
    } else if (tiempoUsado <= tiempoLimite * 0.75) {
      descuento = 20;
      nivel = '🌟🌟';
      mensaje = '🎉 ¡Excelente! Encontraste todos los pares. 20% de descuento';
    } else {
      descuento = 15;
      nivel = '🌟';
      mensaje = '🎉 ¡Bien hecho! Encontraste todos los pares. 15% de descuento';
    }
  } else if (paresEncontrados >= paresTotales * 0.6) {
    descuento = 10;
    mensaje = '😊 ¡Casi! Encontraste la mayoría. 10% de descuento';
  } else if (paresEncontrados >= paresTotales * 0.4) {
    descuento = 5;
    mensaje = '🤔 Buen intento. Encontraste algunos pares. 5% de descuento';
  } else {
    descuento = 0;
    mensaje = '😅 Sigue practicando. ¡La próxima vez será mejor!';
  }
  
  return {
    paresEncontrados,
    paresTotales,
    tiempoUsado,
    descuento,
    mensaje,
    nivel,
    puntaje: Math.round(puntaje),
    completo: paresEncontrados === paresTotales,
  };
};

export {
  EMOJIS,
  CONFIG,
  crearTablero,
  verificarVictoria,
  calcularResultado,
};