// components/juegos/CazadorFantasmas/index.jsx
import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  crearTablero,
  calcularResultado,
  CONFIG,
  PERSONAJES,
} from './logic';
import { useModal } from '../../modals/modal';
import { JuegoHeader } from '../JuegoHeader';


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

function FloatingScorePop({ floatPop }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    translateY.setValue(0);
    opacity.setValue(1);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -24,
        duration: 650,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [floatPop?.key]);

  return (
    <Animated.Text
      style={[
        styles.floatingScoreText,
        {
          color: floatPop.color,
          opacity: opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {floatPop.texto}
    </Animated.Text>
  );
}

function CeldaItem({ celda, index, cellSize, onPress, disabled, floatPop }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (celda) {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [celda?.timestamp]);

  const personaje = celda?.personaje;
  const emoji = personaje ? personaje.emoji : null;
  const esFantasma = personaje?.esBueno;

  let estiloFondo = styles.celdaVacia;
  if (personaje) {
    estiloFondo = esFantasma ? styles.celdaFantasma : styles.celdaEnemigo;
  }

  return (
    <TouchableOpacity
      style={[
        styles.celda,
        { width: cellSize, height: cellSize },
        estiloFondo,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled}
    >
      {personaje ? (
        <Animated.View
          style={{
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={styles.celdaTexto}>{emoji}</Text>
        </Animated.View>
      ) : (
        <Text style={styles.celdaTexto}>🌑</Text>
      )}

      {floatPop && <FloatingScorePop floatPop={floatPop} />}
    </TouchableOpacity>
  );
}

export default function CazadorFantasmas({ onResultado, onVolverAlMenu, modoDiversion = false }) {
  const { showSuccess, showAlert, ModalComponent } = useModal();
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
  const [floatingPoints, setFloatingPoints] = useState({});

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
    setFloatingPoints({});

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

  const mostrarPuntajeFlotante = (index, texto, esBueno) => {
    const key = Date.now() + Math.random();
    setFloatingPoints(prev => ({
      ...prev,
      [index]: { texto, color: esBueno ? COLORS.accent[500] : COLORS.error, key }
    }));

    setTimeout(() => {
      if (isMounted.current) {
        setFloatingPoints(prev => {
          if (prev[index]?.key === key) {
            const copy = { ...prev };
            delete copy[index];
            return copy;
          }
          return prev;
        });
      }
    }, 750);
  };

  const handleTocarCelda = (index) => {
    if (!juegoActivoRef.current || juegoTerminado) return;

    const celda = tablero[index];
    if (!celda) return;

    const personaje = celda.personaje;

    if (personaje.esBueno) {
      const puntosGanados = personaje.puntos;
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
      mostrarPuntajeFlotante(index, `+${puntosGanados}`, true);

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
      mostrarPuntajeFlotante(index, `${personaje.puntos}`, false);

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

    // ✅ Notificar SIEMPRE al padre, sin mostrar modales propios
    if (onResultado) {
      onResultado({
        ganador: resultado.descuento > 0 ? 'cliente' : 'nadie',
        descuento: resultado.descuento,
        mensaje: resultado.mensaje,
        puntos: puntosRef.current,
        aciertos: aciertosRef.current,
        errores: erroresRef.current,
        mejorCombo: mejorComboRef.current,
        nivel: resultado.nivel || '',
      });
    }

    // Volver al menú (el JuegosScreen muestra el modal correspondiente)
    if (onVolverAlMenu) {
      onVolverAlMenu();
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

  const formatearTiempo = (segundos) => `${segundos}s`;

  return (
    <View style={styles.container}>
      <JuegoHeader
        title="Cazador de Fantasmas"
        onBack={onVolverAlMenu}
        stats={[
          { label: 'Puntos', value: puntos, icon: '⭐' },
          { label: 'Tiempo', value: `${tiempo}s`, icon: '⏱️' },
          { label: 'Aciertos', value: aciertos, icon: '✅' },
          { label: 'Errores', value: errores, icon: '❌' },
          ...(combo > 1 ? [{ label: 'Combo', value: `${combo}x`, icon: '🔥' }] : [])
        ]}
      />
      <Text style={styles.mensaje}>{mensaje}</Text>

      <View style={styles.tablero}>
        {tablero.map((celda, index) => (
          <CeldaItem
            key={index}
            celda={celda}
            index={index}
            cellSize={CELL_SIZE}
            onPress={() => handleTocarCelda(index)}
            disabled={!juegoActivo || juegoTerminado}
            floatPop={floatingPoints[index]}
          />
        ))}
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

      <ModalComponent />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    backgroundColor: 'transparent',
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
    width: '100%',
  },
  titulo: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.bone[100],
    fontFamily: 'Nunito',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 6,
    flexWrap: 'wrap',
    gap: 6,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(62, 20, 84, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(154, 70, 203, 0.5)',
  },
  statLabel: {
    fontSize: 14,
    marginRight: 4,
    color: COLORS.bone[300],
  },
  statValue: {
    color: COLORS.accent[400],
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
    minHeight: 28,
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
    backgroundColor: 'rgba(62, 20, 84, 0.95)',
    padding: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(154, 70, 203, 0.4)',
  },
  celda: {
    backgroundColor: COLORS.primary[900],
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(154, 70, 203, 0.3)',
    margin: 1,
    position: 'relative',
  },
  celdaVacia: {
    backgroundColor: COLORS.primary[900],
    borderColor: 'rgba(154, 70, 203, 0.3)',
  },
  celdaFantasma: {
    backgroundColor: 'rgba(31, 163, 114, 0.25)',
    borderColor: COLORS.accent[500],
    shadowColor: COLORS.accent[500],
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  celdaEnemigo: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    borderColor: COLORS.error,
  },
  celdaTexto: {
    fontSize: 28,
  },
  floatingScoreText: {
    position: 'absolute',
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'Creepster_400Regular',
    zIndex: 25,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  boton: {
    width: '100%',
    maxWidth: 320,
    marginTop: 10,
    marginBottom: 8,
    paddingVertical: 14,
    backgroundColor: COLORS.accent[500],
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: COLORS.accent[500],
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  botonDeshabilitado: {
    opacity: 0.5,
  },
  botonTexto: {
    color: '#280C36',
    fontSize: 18,
    fontWeight: '900',
    fontFamily: 'Nunito',
  },
});