import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { HeaderBar } from '../layout/HeaderBar';

export function MenuHeader({ mesaNumero, cartItems, total }) {
  return (
    <>
      {/* ✅ HEADER BAR */}
      <HeaderBar subtitle="MENÚ DEL RESTOBAR" />

      {/* TÍTULO Y MESA */}
      <View className="flex-row justify-between items-center px-4 pt-2 pb-2">
        <View className="flex-row items-baseline gap-2.5">
          <TextApp className="text-3xl font-black text-accent-500">Menú</TextApp>
          {mesaNumero && (
            <TextApp className="text-bone-300 text-[17px]">Mesa {mesaNumero}</TextApp>
          )}
        </View>

        {/* {cartItems.length > 0 && (
          <View className="bg-accent-500 px-3 py-1.5 rounded-full flex-row items-center">
            <Ionicons name="cart" size={14} color="#280C36" />
            <TextApp className="text-primary-900 font-bold text-xs ml-1.5">
              {cartItems.reduce((acc, i) => acc + i.cantidad, 0)} • $
              {total.toLocaleString('es-AR', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </TextApp>
          </View>
        )} */}
      </View>
    </>
  );
}