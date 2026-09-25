import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';

const COLORS = {
  primary: {
    400: '#9A46CB',
    700: '#551B73',
    800: '#3E1454',
  },
  secondary: {
    500: '#F59E0B',
  },
  accent: {
    400: '#A9E85E',
    500: '#8FD943',
  },
  bone: {
    100: '#FBF4E6',
    200: '#F5E7CE',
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

      <Text
        style={styles.titulo}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {title}
      </Text>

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
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 2,
    padding: 8,
    zIndex: 10,
  },
  titulo: {
    fontSize: 26,
    color: COLORS.bone[100],
    fontFamily: 'Creepster_400Regular',
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 40,
    marginBottom: 10,
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    flexWrap: 'wrap',
    gap: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '47%',
    backgroundColor: 'rgba(62, 20, 84, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(154, 70, 203, 0.45)',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  statIcon: {
    fontSize: 15,
    marginRight: 5,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.bone[200],
    marginRight: 4,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.accent[500],
  },
});
