import { View, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { ESTADOS_PEDIDO_LABELS } from '@/constants';


const obtenerEstadoPedido = (estado) => {
  return ESTADOS_PEDIDO_LABELS[estado] || 'En revisión';
};
export function PedidoActivoCard({
  pedidoActual,
  respuestaClienteRegistrada,
  onPress
}) {
  if (!pedidoActual) return null;

  const tituloPedido = respuestaClienteRegistrada ? 'Pedido finalizado' : 'Pedido en curso';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className="bg-primary-900/90 border-2 border-primary-500/30 rounded-3xl p-6 mb-5 shadow-xl"
    >
      <View className="flex-row items-center justify-between mb-3">
        <TextApp className="text-2xl font-black text-bone-100 flex-1 mr-2">{tituloPedido}</TextApp>
        <View className="bg-primary-950/80 border border-accent-400/40 px-3.5 py-1.5 rounded-full shadow-sm">
          <TextApp className="text-sm font-black text-accent-400">
            #{pedidoActual.id.slice(0, 8)}
          </TextApp>
        </View>
      </View>

      {/* <TextApp className="text-xl font-bold text-bone-100 mb-4 leading-snug">
        {pedidoActual.pedido_items
          ?.map((item) => `${item.cantidad}x ${item.productos?.nombre || 'Producto'}`)
          .join(', ') || 'Detalle del pedido'}
      </TextApp> */}

      <View className="flex-row items-center justify-between py-2 border-t border-primary-500/20 mb-1">
        <TextApp className="text-lg text-bone-200 font-semibold">Estado:</TextApp>
        <TextApp className="text-xl font-black text-accent-400">
          {obtenerEstadoPedido(pedidoActual.estado)}
        </TextApp>
      </View>

      <View className="flex-row items-center justify-center mt-3 gap-x-2">
        <FontAwesome6 name="lightbulb" size={16} color="#8FD943" />
        <TextApp className="text-base text-primary-100 font-semibold">
          Tocá para ver el detalle completo
        </TextApp>
      </View>
    </TouchableOpacity>
  );
}
