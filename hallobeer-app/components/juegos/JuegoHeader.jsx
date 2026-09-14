import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';

const COLORS = {
  primary: {
    400: '#9A46CB',
    700: '#551B73',
  },
  secondary: {
    500: '#F59E0B',
  },
  bone: {
    100: '#F5F5F7',
  },
};

export function JuegoHeader({ title, stats = [], onBack }) {
  return (
    <View style={styles.headerContainer}>
      {onBack && (
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <FontAwesome6 name="arrow-left" size={18} color={COLORS.bone[100]} />
        </TouchableOpacity>
      )}

      <Text style={styles.titulo}>{title}</Text>

      {stats.length > 0 && (
        <View style={styles.statsRow}>
          {stats.map((stat, idx) => (
            <View key={idx} style={styles.statItem}>
              {stat.icon && <Text style={styles.statIcon}>{stat.icon}</Text>}
              <Text style={styles.statLabel}>{stat.label}:</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    alignItems: 'center',
    marginBottom: 12,
    width: '100%',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
    zIndex: 10,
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
  statIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.bone[100],
    marginRight: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.secondary[500],
  },
});
