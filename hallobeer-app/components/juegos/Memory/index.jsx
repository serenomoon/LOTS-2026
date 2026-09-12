// components/juegos/Memory/index.jsx
import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useModal } from '@/components/modal';
import { 
  crearTablero,
  verificarVictoria,
  calcularResultado,
  CONFIG,
} from './logic';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 60) / 4; // 4 columnas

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

export default function MemoryGame({ onResultado, onVolverAlMenu }) {
  const { showSuccess, showAlert, modalElement } = useModal();
  const [cartas, setCartas] = useState([]);
  const [cartaSeleccionada, setCartaSeleccionada] = useState(null);
  const [paresEncontrados, setParesEncontrados] = useState(0);
  const [tiempo, setTiempo] = useState(0);
  const [juegoIniciado, setJuegoIniciado] = useState(false);
  const [juegoTerminado, setJuegoTerminado] = useState(false);
  const [mensaje, setMensaje] = useState('🎃 Toca una carta para comenzar');
  const [bloqueado, setBloqueado] = useState(false);
  const [movimientos, setMovimientos] = useState(0);
  
  const paresTotales = CONFIG.PARES;

  // Iniciar juego
  const iniciarJuego = () => {
    const nuevoTablero = crearTablero(paresTotales);
    setCartas(nuevoTablero);
    setCartaSeleccionada(null);
    setParesEncontrados(0);
    setTiempo(0);
    setJuegoIniciado(false);
    setJuegoTerminado(false);
    setMensaje('🎃 Toca una carta para comenzar');
    setBloqueado(false);
    setMovimientos(0);
  };

  // Iniciar el cronómetro al primer toque
  const iniciarCronometro = () => {
    if (!juegoIniciado && !juegoTerminado) {
      setJuegoIniciado(true);
      setMensaje('⏱️ ¡Encuentra todos los pares!');
    }
  };

  // Efecto para el cronómetro
  useEffect(() => {
    let timer;
    if (juegoIniciado && !juegoTerminado) {
      timer = setInterval(() => {
        setTiempo(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [juegoIniciado, juegoTerminado]);

  // Manejar selección de carta
  const handleSeleccionarCarta = (index) => {
    if (bloqueado) return;
    if (juegoTerminado) return;
    if (cartas[index].encontrada) return;
    if (cartas[index].estaVolteada) return;
    
    iniciarCronometro();

    const nuevasCartas = [...cartas];
    nuevasCartas[index].estaVolteada = true;
    setCartas(nuevasCartas);

    if (cartaSeleccionada === null) {
      setCartaSeleccionada(index);
      return;
    }

    const primeraCarta = cartaSeleccionada;
    const segundaCarta = index;
    
    if (primeraCarta === segundaCarta) return;

    setMovimientos(prev => prev + 1);
    setBloqueado(true);

    if (cartas[primeraCarta].emoji === cartas[segundaCarta].emoji) {
      const nuevasCartas2 = [...nuevasCartas];
      nuevasCartas2[primeraCarta].encontrada = true;
      nuevasCartas2[segundaCarta].encontrada = true;
      nuevasCartas2[primeraCarta].estaVolteada = true;
      nuevasCartas2[segundaCarta].estaVolteada = true;
      setCartas(nuevasCartas2);
      
      setParesEncontrados(prev => prev + 1);
      setCartaSeleccionada(null);
      setBloqueado(false);

      if (verificarVictoria(nuevasCartas2)) {
        finalizarJuego();
      }
    } else {
      setTimeout(() => {
        const nuevasCartas3 = [...nuevasCartas];
        nuevasCartas3[primeraCarta].estaVolteada = false;
        nuevasCartas3[segundaCarta].estaVolteada = false;
        setCartas(nuevasCartas3);
        setCartaSeleccionada(null);
        setBloqueado(false);
      }, 800);
    }
  };

  const finalizarJuego = () => {
    setJuegoTerminado(true);
    setJuegoIniciado(false);
    
    const resultado = calcularResultado(
      paresEncontrados,
      paresTotales,
      tiempo,
      CONFIG.TIEMPO_LIMITE
    );
    
    setMensaje('🎮 Juego terminado');

    if (resultado.descuento > 0) {
      showSuccess(
        `🎉 ${resultado.descuento}% DE DESCUENTO`,
        `${resultado.mensaje}\n\n📊 Pares: ${paresEncontrados}/${paresTotales} | ⏱️ ${tiempo}s | 🔄 ${movimientos} movimientos`,
        {
          acceptText: '¡Genial!',
          onAccept: () => {
            if (onResultado) {
              onResultado({
                ganador: resultado.completo ? 'cliente' : 'nadie',
                descuento: resultado.descuento,
                mensaje: resultado.mensaje,
                paresEncontrados: paresEncontrados,
                paresTotales: paresTotales,
                tiempoUsado: tiempo,
                nivel: resultado.nivel,
                movimientos: movimientos,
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
        '😅 Sigue practicando',
        `${resultado.mensaje}\n\n📊 Pares: ${paresEncontrados}/${paresTotales} | ⏱️ ${tiempo}s | 🔄 ${movimientos} movimientos`,
        {
          acceptText: 'Intentar de nuevo',
          onAccept: () => {
            if (onResultado) {
              onResultado({
                ganador: 'nadie',
                descuento: 0,
                mensaje: resultado.mensaje,
                paresEncontrados: paresEncontrados,
                paresTotales: paresTotales,
                tiempoUsado: tiempo,
                nivel: '',
                movimientos: movimientos,
              });
            }
            iniciarJuego();
          }
        }
      );
    }
  };

  const reiniciarJuego = () => {
    iniciarJuego();
  };

  const formatearTiempo = (segundos) => {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderCarta = (carta, index) => {
    const estaVolteada = carta.estaVolteada || carta.encontrada;
    
    return (
      <TouchableOpacity
        key={carta.id}
        style={[
          styles.carta,
          { width: CARD_SIZE, height: CARD_SIZE },
          carta.encontrada && styles.cartaEncontrada,
        ]}
        onPress={() => handleSeleccionarCarta(index)}
        activeOpacity={0.8}
        disabled={juegoTerminado}
      >
        <Text style={styles.cartaTexto}>
          {estaVolteada ? carta.emoji : '🎃'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>🧠 Juego de Memoria</Text>
        
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>⏱️</Text>
            <Text style={styles.statValue}>{formatearTiempo(tiempo)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>🎯</Text>
            <Text style={styles.statValue}>{paresEncontrados}/{paresTotales}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>🔄</Text>
            <Text style={styles.statValue}>{movimientos}</Text>
          </View>
        </View>
        
        <Text style={styles.mensaje}>{mensaje}</Text>
      </View>

      <View style={styles.tablero}>
        {cartas.map((carta, index) => renderCarta(carta, index))}
      </View>

      <View style={styles.botones}>
        <TouchableOpacity style={styles.boton} onPress={reiniciarJuego}>
          <Text style={styles.botonTexto}>
            {juegoTerminado ? '🔄 Jugar de nuevo' : '🔄 Reiniciar'}
          </Text>
        </TouchableOpacity>
      </View>

      {juegoIniciado && !juegoTerminado && tiempo >= CONFIG.TIEMPO_LIMITE && (
        <View style={styles.alertaTiempo}>
          <Text style={styles.alertaTiempoTexto}>
            ⏰ ¡Se acabó el tiempo!
          </Text>
        </View>
      )}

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
    marginBottom: 16,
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
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 8,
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
  mensaje: {
    color: COLORS.bone[300],
    fontSize: 14,
    textAlign: 'center',
    minHeight: 40,
    fontFamily: 'Nunito',
    fontWeight: '600',
  },
  tablero: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.primary[700],
    padding: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.primary[500],
  },
  carta: {
    backgroundColor: COLORS.primary[800],
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary[500],
    margin: 2,
  },
  cartaEncontrada: {
    borderColor: COLORS.accent[500],
    backgroundColor: '#2d4a3e',
    shadowColor: COLORS.accent[500],
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  cartaTexto: {
    fontSize: 28,
  },
  botones: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  boton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    backgroundColor: COLORS.secondary[500],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: COLORS.secondary[500],
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  botonTexto: {
    color: COLORS.bone[100],
    fontSize: 16,
    fontWeight: '900',
    fontFamily: 'Nunito',
  },
  alertaTiempo: {
    marginTop: 8,
    backgroundColor: COLORS.error,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  alertaTiempoTexto: {
    color: COLORS.bone[100],
    fontSize: 14,
    fontWeight: 'bold',
  },
});