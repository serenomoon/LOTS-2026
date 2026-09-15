import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export function JuegoResultadoModal({
  visible,
  ganado = true,
  puntos = 0,
  mensaje,
  onReiniciar,
  onCerrar,
}) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCerrar}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.icon}>{ganado ? '🏆' : '💀'}</Text>
          <Text style={styles.titulo}>{ganado ? '¡Victoria!' : '¡Juego Terminado!'}</Text>
          {mensaje && <Text style={styles.mensaje}>{mensaje}</Text>}
          {puntos > 0 && (
            <View style={styles.puntosBadge}>
              <Text style={styles.puntosTexto}>+{puntos} Puntos Obtenidos</Text>
            </View>
          )}

          <View style={styles.botonesRow}>
            {onReiniciar && (
              <TouchableOpacity style={styles.botonReiniciar} onPress={onReiniciar}>
                <Text style={styles.botonTexto}>Jugar de nuevo</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.botonCerrar} onPress={onCerrar}>
              <Text style={styles.botonCerrarTexto}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#3b184e',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#9A46CB',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F5F5F7',
    marginBottom: 8,
    textAlign: 'center',
  },
  mensaje: {
    fontSize: 14,
    color: '#D1D5DB',
    textAlign: 'center',
    marginBottom: 16,
  },
  puntosBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  puntosTexto: {
    color: '#1F2937',
    fontWeight: 'bold',
    fontSize: 14,
  },
  botonesRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  botonReiniciar: {
    flex: 1,
    backgroundColor: '#9A46CB',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  botonTexto: {
    color: 'white',
    fontWeight: 'bold',
  },
  botonCerrar: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  botonCerrarTexto: {
    color: '#D1D5DB',
    fontWeight: 'bold',
  },
});
