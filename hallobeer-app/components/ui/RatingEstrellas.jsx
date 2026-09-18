import { View, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { ENCUESTAS_THEME_COLORS } from '@/constants';

/**
 * ⭐ RatingEstrellas.jsx
 * Componente atómico reutilizable para selección de calificaciones por estrellas.
 * Utiliza los colores oficiales del sistema de diseño (HalloBeer Theme).
 */
export function RatingEstrellas({
  valorActual = 0,
  onSelect,
  maxEstrellas = 5,
  size = 32,
  activeColor = ENCUESTAS_THEME_COLORS.STAR_ACTIVE,
  inactiveColor = ENCUESTAS_THEME_COLORS.STAR_INACTIVE,
  containerClassName = 'flex-row justify-between w-full max-w-[250px] mx-auto mt-2'
}) {
  const estrellas = Array.from({ length: maxEstrellas }, (_, i) => i + 1);

  return (
    <View className={containerClassName}>
      {estrellas.map((num) => (
        <TouchableOpacity
          key={num}
          onPress={() => onSelect && onSelect(num)}
          activeOpacity={0.7}
          className="p-2"
        >
          <FontAwesome
            name={num <= valorActual ? 'star' : 'star-o'}
            size={size}
            color={num <= valorActual ? activeColor : inactiveColor}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}
