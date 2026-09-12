// components/juegos/CazadorFantasmas/index.jsx
import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  crearTablero,
  calcularResultado,
  CONFIG,
  PERSONAJES,
} from './logic';
import { useModal } from '@/components/modal';

const { width } = Dimensions.get('window');
const CELL_SIZE = (width - 60) / CONFIG.COLUMNAS;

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
  error: '#EF4444',
  warning: '#F59E0B',
  halloween: '#FF6B35',
};

export default function CazadorFantasmas({ onResultado, onVolverAlMenu }) {
  const { showSuccess, showAlert, modalElement } = useModal();
  const [tablero, setTablero] = useState(crearTablero());
  const [puntos, setPuntos] = useState(0);
  const [tiempo, setTiempo] = useState(CONFIG.TIEMPO_JUEGO);
  const [juegoActivo, setJuegoActivo] = useState(false);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [mensaje, setMensaje] = useState('🎃 Toca "Empezar" para cazar fantasmas');
  const [aciertos, setAciertos] = useState(0);
  const [errores, setErrores] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mejorCombo, setMejorCombo] = useState(0);

  const aciertosRef = useRef(0);
  const erroresRef = useRef(0);
  const puntosRef = useRef(0);
  const mejorComboRef = useRef(0);
  const comboRef = useRef(0);

  const juegoActivoRef = useRef(false);
  const timeoutRef = useRef(null);
  const intervaloRef = useRef(null);
  const tiempoRef = useRef(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      limpiarTimers();
    };
  }, []);

  const aparecerPersonaje = () => {
    if (!isMounted.current || !juegoActivoRef.current || juegoTerminado) {
      return;
    }

    setTablero(prev => {
      const nuevoTablero = [...prev];

      for (let i = 0; i < nuevoTablero.length; i++) {
        if (nuevoTablero[i] && nuevoTablero[i].timestamp) {
          const tiempoViejo = Date.now() - nuevoTablero[i].timestamp;
          if (tiempoViejo > CONFIG.TIEMPO_VISIBLE) {
            nuevoTablero[i] = null;
          }
        }
      }

      const celdasVacias = nuevoTablero
        .map((celda, index) => celda === null ? index : null)
        .filter(index => index !== null);

      if (celdasVacias.length === 0) {
        programarSiguienteAparicion();
        return nuevoTablero;
      }

      const indiceAleatorio = celdasVacias[Math.floor(Math.random() * celdasVacias.length)];

      const rand = Math.random();
      let personaje;
      if (rand < 0.75) {
        personaje = PERSONAJES.FANTASMA;
      } else if (rand < 0.88) {
        personaje = PERSONAJES.CALABAZA;
      } else {
        personaje = PERSONAJES.MURCIELAGO;
      }

      nuevoTablero[indiceAleatorio] = {
        personaje: personaje,
        timestamp: Date.now(),
      };

      programarSiguienteAparicion();
      return nuevoTablero;
    });
  };

  const programarSiguienteAparicion = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!juegoActivoRef.current || juegoTerminado || !isMounted.current) {
      return;
    }

    const delay = CONFIG.INTERVALO_APARICION + Math.random() * 400;
    timeoutRef.current = setTimeout(() => {
      aparecerPersonaje();
    }, delay);
  };

  const iniciarJuego = () => {
    console.log('🎮 Iniciando Cazador de Fantasmas...');

    limpiarTimers();

    aciertosRef.current = 0;
    erroresRef.current = 0;
    puntosRef.current = 0;
    comboRef.current = 0;
    mejorComboRef.current = 0;

    setTablero(crearTablero());
    setPuntos(0);
    setTiempo(CONFIG.TIEMPO_JUEGO);
    setJuegoActivo(true);
    setJuegoTerminado(false);
    setMensaje('👻 ¡Caza fantasmas! (toca solo los 👻)');
    setAciertos(0);
    setErrores(0);
    setCombo(0);
    setMejorCombo(0);

    juegoActivoRef.current = true;

    if (tiempoRef.current) clearInterval(tiempoRef.current);
    tiempoRef.current = setInterval(() => {
      setTiempo(prev => {
        if (prev <= 1) {
          finalizarJuego();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimeout(() => {
      if (juegoActivoRef.current && !juegoTerminado) {
        aparecerPersonaje();
      }
    }, 300);
  };

  const handleTocarCelda = (index) => {
    if (!juegoActivoRef.current || juegoTerminado) return;

    const celda = tablero[index];
    if (!celda) return;

    const personaje = celda.personaje;

    if (personaje.esBueno) {
      const puntosGanados = personaje.puntos + (comboRef.current * 2);
      puntosRef.current += puntosGanados;
      aciertosRef.current += 1;
      comboRef.current += 1;

      if (comboRef.current > mejorComboRef.current) {
        mejorComboRef.current = comboRef.current;
      }

      setPuntos(puntosRef.current);
      setAciertos(aciertosRef.current);
      setCombo(comboRef.current);
      setMejorCombo(mejorComboRef.current);

      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) { }

      setTablero(prev => {
        const nuevoTablero = [...prev];
        nuevoTablero[index] = null;
        return nuevoTablero;
      });
    } else {
      puntosRef.current += personaje.puntos;
      erroresRef.current += 1;
      comboRef.current = 0;

      setPuntos(puntosRef.current);
      setErrores(erroresRef.current);
      setCombo(0);

      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch (e) { }

      setTablero(prev => {
        const nuevoTablero = [...prev];
        nuevoTablero[index] = null;
        return nuevoTablero;
      });
    }
  };

  const finalizarJuego = () => {
    if (juegoTerminado) return;

    console.log('🏁 Finalizando juego...');
    
    setJuegoActivo(false);
    setJuegoTerminado(true);
    juegoActivoRef.current = false;
    limpiarTimers();

    const resultado = calcularResultado(puntosRef.current);

    if (resultado.descuento > 0) {
      showSuccess(
        `🎉 ${resultado.descuento}% DE DESCUENTO`,
        `${resultado.mensaje}\n\n📊 Puntos: ${puntosRef.current} | Aciertos: ${aciertosRef.current}`,
        {
          acceptText: '¡Genial!',
          onAccept: () => {
            if (onResultado) {
              onResultado({
                ganador: 'cliente',
                descuento: resultado.descuento,
                mensaje: resultado.mensaje,
                puntos: puntosRef.current,
                aciertos: aciertosRef.current,
                errores: erroresRef.current,
                mejorCombo: mejorComboRef.current,
                nivel: resultado.nivel,
              });
            }
            // ✅ Volver al menú de juegos
            if (onVolverAlMenu) {
              onVolverAlMenu();
            }
          }
        }
      );
    } else {
      showAlert(
        '😅 Sigue participando',
        `${resultado.mensaje}\n\n📊 Puntos: ${puntosRef.current} | Aciertos: ${aciertosRef.current}`,
        {
          acceptText: 'Intentar de nuevo',
          onAccept: () => {
            if (onResultado) {
              onResultado({
                ganador: 'nadie',
                descuento: 0,
                mensaje: resultado.mensaje,
                puntos: puntosRef.current,
                aciertos: aciertosRef.current,
                errores: erroresRef.current,
                mejorCombo: mejorComboRef.current,
                nivel: '',
              });
            }
            iniciarJuego();
          }
        }
      );
    }
  };

  const limpiarTimers = () => {
    if (tiempoRef.current) {
      clearInterval(tiempoRef.current);
      tiempoRef.current = null;
    }
    if (intervaloRef.current) {
      clearInterval(intervaloRef.current);
      intervaloRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const renderCelda = (celda, index) => {
    const personaje = celda?.personaje;
    const emoji = personaje ? personaje.emoji : null;
    const esFantasma = personaje?.esBueno;

    let estiloFondo = styles.celdaVacia;
    if (personaje) {
      estiloFondo = esFantasma ? styles.celdaFantasma : styles.celdaEnemigo;
    }

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.celda,
          { width: CELL_SIZE, height: CELL_SIZE },
          estiloFondo,
        ]}
        onPress={() => handleTocarCelda(index)}
        activeOpacity={0.8}
        disabled={!juegoActivo || juegoTerminado}
      >
        <Text style={styles.celdaTexto}>
          {emoji || '🌑'}
        </Text>
      </TouchableOpacity>
    );
  };

  const formatearTiempo = (segundos) => `${segundos}s`;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>👻 Cazador de Fantasmas</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>⭐</Text>
            <Text style={styles.statValue}>{puntos}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>⏱️</Text>
            <Text style={[styles.statValue, tiempo <= 5 && styles.statValueWarning]}>
              {formatearTiempo(tiempo)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>✅</Text>
            <Text style={styles.statValue}>{aciertos}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>❌</Text>
            <Text style={styles.statValue}>{errores}</Text>
          </View>
          {combo > 1 && (
            <View style={[styles.statItem, styles.comboBadge]}>
              <Text style={styles.statLabel}>🔥</Text>
              <Text style={styles.statValue}>{combo}x</Text>
            </View>
          )}
        </View>

        <Text style={styles.mensaje}>{mensaje}</Text>
      </View>

      <View style={styles.tablero}>
        {tablero.map((celda, index) => renderCelda(celda, index))}
      </View>

      <View style={styles.leyenda}>
        <View style={styles.leyendaItem}>
          <Text style={styles.leyendaEmoji}>👻</Text>
          <Text style={[styles.leyendaTexto, styles.leyendaTextoBueno]}>+10 pts</Text>
        </View>
        <View style={styles.leyendaItem}>
          <Text style={styles.leyendaEmoji}>🎃</Text>
          <Text style={[styles.leyendaTexto, styles.leyendaTextoError]}>-5 pts</Text>
        </View>
        <View style={styles.leyendaItem}>
          <Text style={styles.leyendaEmoji}>🦇</Text>
          <Text style={[styles.leyendaTexto, styles.leyendaTextoError]}>-3 pts</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.boton, (juegoActivo && !juegoTerminado) && styles.botonDeshabilitado]}
        onPress={iniciarJuego}
        disabled={juegoActivo && !juegoTerminado}
      >
        <Text style={styles.botonTexto}>
          {juegoTerminado ? '🔄 Jugar de nuevo' :
            juegoActivo ? '⏳ Jugando...' : '🎯 Empezar'}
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
    padding: 16,
    backgroundColor: COLORS.primary[600],
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
    width: '100%',
  },
  titulo: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.bone[100],
    fontFamily: 'Nunito',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 8,
    flexWrap: 'wrap',
    gap: 6,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary[700],
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary[400],
  },
  statLabel: {
    fontSize: 14,
    marginRight: 4,
    color: COLORS.bone[300],
  },
  statValue: {
    color: COLORS.bone[100],
    fontSize: 16,
    fontWeight: '800',
  },
  statValueWarning: {
    color: COLORS.error,
  },
  comboBadge: {
    backgroundColor: COLORS.halloween,
    borderColor: COLORS.halloween,
  },
  mensaje: {
    color: COLORS.bone[300],
    fontSize: 14,
    textAlign: 'center',
    minHeight: 36,
    fontFamily: 'Nunito',
    fontWeight: '600',
  },
  tablero: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.primary[700],
    padding: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.primary[500],
  },
  celda: {
    backgroundColor: COLORS.primary[800],
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary[500],
    margin: 1,
  },
  celdaVacia: {
    backgroundColor: COLORS.primary[800],
    borderColor: COLORS.primary[500],
  },
  celdaFantasma: {
    backgroundColor: '#2d4a3e',
    borderColor: COLORS.accent[500],
    shadowColor: COLORS.accent[500],
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  celdaEnemigo: {
    backgroundColor: '#4a2a2a',
    borderColor: COLORS.error,
  },
  celdaTexto: {
    fontSize: 28,
  },
  leyenda: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
    gap: 20,
  },
  leyendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  leyendaEmoji: {
    fontSize: 18,
  },
  leyendaTexto: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Nunito',
  },
  leyendaTextoBueno: {
    color: COLORS.accent[500],
  },
  leyendaTextoError: {
    color: COLORS.error,
  },
  boton: {
    marginTop: 16,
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
  botonDeshabilitado: {
    opacity: 0.5,
  },
  botonTexto: {
    color: COLORS.bone[100],
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'Nunito',
  },
});