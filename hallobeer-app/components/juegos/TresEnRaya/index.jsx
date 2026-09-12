// components/juegos/TresEnRaya/index.jsx
import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useModal } from '@/components/modal';
import { 
  crearTableroInicial,
  verificarGanador,
  verificarFinDelJuego,
  movimientoMaquina,
  calcularDescuento,
} from './logic';

// ✅ Colores de la guía de estilos HalloBeer
const COLORS = {
  primary: {
    400: '#9A46CB',
    500: '#832DB0',
    600: '#6B2390',
    700: '#551B73',
    800: '#3E1454',
    900: '#280C36',
  },
  secondary: {
    300: '#5AD89E',
    400: '#33C289',
    500: '#1FA372',
  },
  accent: {
    400: '#A9E85E',
    500: '#8FD943',
  },
  bone: {
    100: '#FBF4E6',
    200: '#F5E7CE',
    300: '#EAD6AE',
  },
  halloween: '#FF6B35',
};

export default function TresEnRaya({ onResultado, onVolverAlMenu }) {
  const { showSuccess, showAlert, modalElement } = useModal();
  const [tablero, setTablero] = useState(crearTableroInicial());
  const [turno, setTurno] = useState('X');
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [mensaje, setMensaje] = useState('🎯 Tu turno (X)');
  const [jugando, setJugando] = useState(false);
  
  const tableroRef = useRef(tablero);
  const turnoRef = useRef(turno);

  useEffect(() => {
    tableroRef.current = tablero;
  }, [tablero]);

  useEffect(() => {
    turnoRef.current = turno;
  }, [turno]);

  const jugarMaquina = () => {
    if (turnoRef.current !== 'O' || juegoTerminado) return;
    
    setJugando(true);
    setMensaje('🤖 Pensando...');
    
    setTimeout(() => {
      const movimiento = movimientoMaquina(tableroRef.current);
      
      if (movimiento !== undefined && movimiento !== null) {
        const nuevoTablero = [...tableroRef.current];
        nuevoTablero[movimiento] = 'O';
        setTablero(nuevoTablero);
        
        const resultado = verificarFinDelJuego(nuevoTablero);
        if (resultado.terminado) {
          finalizarJuego(resultado);
        } else {
          setTurno('X');
          setMensaje('🎯 Tu turno (X)');
        }
      }
      setJugando(false);
    }, 500 + Math.random() * 500);
  };

  useEffect(() => {
    if (turno === 'O' && !juegoTerminado && !jugando) {
      jugarMaquina();
    }
  }, [turno, tablero]);

  const realizarMovimiento = (index) => {
    if (tablero[index] !== null || juegoTerminado || turno !== 'X' || jugando) return;

    const nuevoTablero = [...tablero];
    nuevoTablero[index] = 'X';
    setTablero(nuevoTablero);

    const resultado = verificarFinDelJuego(nuevoTablero);
    if (resultado.terminado) {
      finalizarJuego(resultado);
      return;
    }

    setTurno('O');
    setMensaje('🤖 Turno de la máquina');
  };

  const finalizarJuego = (resultado) => {
    setJuegoTerminado(true);
    setJugando(false);
    
    const premio = calcularDescuento(resultado.ganador);
    setMensaje('🎮 Juego terminado');
    
    if (premio.descuento > 0) {
      showSuccess(
        `🎉 ${premio.descuento}% DE DESCUENTO`,
        premio.mensaje,
        {
          acceptText: '¡Genial!',
          onAccept: () => {
            if (onResultado) {
              onResultado({
                ganador: resultado.ganador === 'X' ? 'cliente' : 
                          resultado.ganador === 'O' ? 'maquina' : 'empate',
                descuento: premio.descuento,
                mensaje: premio.mensaje,
              });
            }
            if (onVolverAlMenu) {
              onVolverAlMenu();
            }
          }
        }
      );
    } else {
      showAlert(
        resultado.ganador === 'O' ? '😅 La máquina ganó' : '🤝 Empate',
        premio.mensaje,
        {
          acceptText: 'Intentar de nuevo',
          onAccept: () => {
            if (onResultado) {
              onResultado({
                ganador: resultado.ganador === 'X' ? 'cliente' : 
                          resultado.ganador === 'O' ? 'maquina' : 'empate',
                descuento: 0,
                mensaje: premio.mensaje,
              });
            }
            reiniciarJuego();
          }
        }
      );
    }
  };

  const reiniciarJuego = () => {
    const nuevoTablero = crearTableroInicial();
    setTablero(nuevoTablero);
    setTurno('X');
    setJuegoTerminado(false);
    setMensaje('🎯 Tu turno (X)');
    setJugando(false);
  };

  const esCeldaGanadora = (index) => {
    if (!juegoTerminado) return false;
    const ganador = verificarGanador(tablero);
    if (!ganador) return false;
    
    const combinacionesGanadoras = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    
    return combinacionesGanadoras.some(combo => 
      combo.includes(index) && combo.every(i => tablero[i] === ganador)
    );
  };

  const renderCelda = (index) => {
    const valor = tablero[index];
    const esGanadora = esCeldaGanadora(index);
    
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.celda,
          esGanadora && styles.celdaGanadora,
        ]}
        onPress={() => realizarMovimiento(index)}
        disabled={jugando || juegoTerminado || turno !== 'X' || valor !== null}
        activeOpacity={0.7}
      >
        <Text style={styles.celdaTexto}>
          {valor === 'X' ? '❌' : valor === 'O' ? '⭕' : ''}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>❌ Tres en Raya</Text>
        <Text style={styles.turno}>{mensaje}</Text>
        {!juegoTerminado && (
          <View style={styles.turnoIndicator}>
            <Text style={styles.turnoIndicatorText}>
              {turno === 'X' ? '🎯 Tu turno' : '🤖 Máquina'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.tableroWrapper}>
        <View style={styles.tablero}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(index => renderCelda(index))}
        </View>
      </View>

      <TouchableOpacity style={styles.botonReiniciar} onPress={reiniciarJuego}>
        <Text style={styles.botonReiniciarTexto}>
          {juegoTerminado ? '🔄 Jugar de nuevo' : '🔄 Reiniciar'}
        </Text>
      </TouchableOpacity>

      {modalElement}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.primary[600],
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  titulo: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.bone[100],
    fontFamily: 'Nunito',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  turno: {
    fontSize: 18,
    color: COLORS.bone[200],
    textAlign: 'center',
    fontFamily: 'Nunito',
    fontWeight: '700',
  },
  turnoIndicator: {
    backgroundColor: COLORS.accent[500],
    paddingHorizontal: 20,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  turnoIndicatorText: {
    color: COLORS.primary[900],
    fontSize: 13,
    fontWeight: '900',
    fontFamily: 'Nunito',
  },
  tableroWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary[700],
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.primary[500],
    padding: 4,
  },
  tablero: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 300,
    height: 300,
    backgroundColor: COLORS.primary[700],
    overflow: 'hidden',
  },
  celda: {
    width: 100,
    height: 100,
    borderWidth: 1.5,
    borderColor: COLORS.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary[800],
  },
  celdaGanadora: {
    backgroundColor: COLORS.accent[500],
    borderColor: COLORS.accent[500],
  },
  celdaTexto: {
    fontSize: 40,
  },
  botonReiniciar: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 14,
    backgroundColor: COLORS.halloween,
    borderRadius: 12,
    shadowColor: COLORS.halloween,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  botonReiniciarTexto: {
    color: COLORS.bone[100],
    fontSize: 16,
    fontWeight: '900',
    fontFamily: 'Nunito',
  },
});