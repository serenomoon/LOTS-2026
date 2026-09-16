import { View } from 'react-native';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';

import { ESTADOS_PEDIDO_LABELS } from '@/constants';

const obtenerEstadoPedido = (estado) => {
  return ESTADOS_PEDIDO_LABELS[estado] || 'En revisión';
};

export function PedidoActivoCard({
  pedidoActual,
  mesaActual,
  mostrarBotonesConfirmacion,
  respuestaClienteRegistrada,
  actualizandoPedido,
  onRespuestaPedido,
}) {
  if (!pedidoActual) return null;

  const tituloPedido = respuestaClienteRegistrada ? 'Pedido finalizado' : 'Pedido en curso';

  return (
    <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-4 mb-5 shadow-lg">
      <View className="flex-row items-center justify-between mb-2">
        <TextApp className="text-lg font-bold text-bone-100">{tituloPedido}</TextApp>
        <View className="bg-primary-800 border border-primary-400/40 px-2 py-1 rounded-full">
          <TextApp className="text-[10px] font-bold text-accent-400">
            #{pedidoActual.id.slice(0, 8)}
          </TextApp>
        </View>
      </View>

      <TextApp className="text-sm text-primary-200 mb-2">
        Mesa #{mesaActual || pedidoActual.mesa_numero || 'Asignada'}
      </TextApp>

      <TextApp className="text-xs text-bone-200 mb-2">
        {pedidoActual.pedido_items
          ?.map((item) => `${item.cantidad}x ${item.productos?.nombre || 'Producto'}`)
          .join(', ') || 'Detalle del pedido'}
      </TextApp>

      <View className="flex-row items-center justify-between mb-3">
        <TextApp className="text-xs text-primary-300">Estado:</TextApp>
        <TextApp className="text-xs font-bold text-accent-400">
          {obtenerEstadoPedido(pedidoActual.estado)}
        </TextApp>
      </View>

      {mostrarBotonesConfirmacion && (
        <View className="flex-row gap-2 mt-2">
          <CustomButton
            textContent="Confirmar"
            variant="primary"
            size="sm"
            containerClassName="flex-1"
            onPress={() => onRespuestaPedido('confirmado')}
            loading={actualizandoPedido}
          />
          <CustomButton
            textContent="Rechazado"
            variant="danger"
            size="sm"
            containerClassName="flex-1"
            onPress={() => onRespuestaPedido('rechazado')}
            loading={actualizandoPedido}
          />
        </View>
      )}
    </View>
  );
}
