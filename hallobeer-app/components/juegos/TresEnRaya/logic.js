// components/juegos/TresEnRaya/logic.js

// Estado inicial del tablero
const crearTableroInicial = () => Array(9).fill(null);

// Combinaciones ganadoras
const combinacionesGanadoras = [
  [0, 1, 2], // fila 1
  [3, 4, 5], // fila 2
  [6, 7, 8], // fila 3
  [0, 3, 6], // columna 1
  [1, 4, 7], // columna 2
  [2, 5, 8], // columna 3
  [0, 4, 8], // diagonal 1
  [2, 4, 6], // diagonal 2
];

// Verificar si hay un ganador
const verificarGanador = (tablero) => {
  for (const combinacion of combinacionesGanadoras) {
    const [a, b, c] = combinacion;
    if (tablero[a] && tablero[a] === tablero[b] && tablero[a] === tablero[c]) {
      return tablero[a]; // 'X' o 'O'
    }
  }
  return null;
};

// Verificar si hay empate
const verificarEmpate = (tablero) => {
  return tablero.every(celda => celda !== null);
};

// Verificar si el juego terminó
const verificarFinDelJuego = (tablero) => {
  const ganador = verificarGanador(tablero);
  if (ganador) return { terminado: true, ganador, empate: false };
  if (verificarEmpate(tablero)) return { terminado: true, ganador: null, empate: true };
  return { terminado: false, ganador: null, empate: false };
};

// Movimiento de la máquina (estratégico pero no perfecto)
const movimientoMaquina = (tablero) => {
  // 1. Si puede ganar, gana
  for (let i = 0; i < 9; i++) {
    if (tablero[i] === null) {
      const tableroPrueba = [...tablero];
      tableroPrueba[i] = 'O';
      if (verificarGanador(tableroPrueba) === 'O') {
        return i;
      }
    }
  }

  // 2. Si el jugador puede ganar, bloquear
  for (let i = 0; i < 9; i++) {
    if (tablero[i] === null) {
      const tableroPrueba = [...tablero];
      tableroPrueba[i] = 'X';
      if (verificarGanador(tableroPrueba) === 'X') {
        return i;
      }
    }
  }

  // 3. Intentar tomar el centro
  if (tablero[4] === null) return 4;

  // 4. Intentar tomar las esquinas
  const esquinas = [0, 2, 6, 8];
  const esquinasDisponibles = esquinas.filter(i => tablero[i] === null);
  if (esquinasDisponibles.length > 0) {
    return esquinasDisponibles[Math.floor(Math.random() * esquinasDisponibles.length)];
  }

  // 5. Tomar cualquier celda disponible
  const disponibles = tablero
    .map((celda, index) => celda === null ? index : null)
    .filter(index => index !== null);
  
  return disponibles[Math.floor(Math.random() * disponibles.length)];
};

// Calcular descuento según resultado
const calcularDescuento = (ganador) => {
  if (ganador === 'X') return { descuento: 15, mensaje: '🎉 ¡Ganaste! 15% de descuento' };
  if (ganador === 'O') return { descuento: 0, mensaje: '😅 La máquina ganó. ¡Sigue participando!' };
  return { descuento: 5, mensaje: '🤝 ¡Empate! 5% de descuento' };
};

export {
  crearTableroInicial,
  verificarGanador,
  verificarEmpate,
  verificarFinDelJuego,
  movimientoMaquina,
  calcularDescuento,
};