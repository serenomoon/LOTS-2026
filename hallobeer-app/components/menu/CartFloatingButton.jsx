import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { TextApp } from '@/components';

export function CartFloatingButton({ cartItems, total, onPress }) {
  if (cartItems.length === 0) return null;

  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {}
    onPress();
  };

  return (
    <View className="absolute bottom-5 left-4 right-4">
      <TouchableOpacity
        activeOpacity={0.9}
        className="bg-accent-500 p-4 rounded-2xl flex-row justify-between items-center shadow-2xl border border-accent-400"
        onPress={handlePress}
      >
        <View className="flex-row items-center">
          <View className="bg-primary-900/20 p-2 rounded-xl mr-2">
            <Ionicons name="cart" size={22} color="#280C36" />
          </View>
          <View>
            <TextApp className="text-primary-900 font-extrabold text-lg">
              Ver Pedido
            </TextApp>
            <TextApp className="text-primary-900/70 text-xs font-bold">
              {cartItems.reduce((acc, i) => acc + i.cantidad, 0)} productos
            </TextApp>
          </View>
        </View>
        <TextApp className="text-primary-900 font-black text-xl">
          ${total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </TextApp>
      </TouchableOpacity>
    </View>
  );
}