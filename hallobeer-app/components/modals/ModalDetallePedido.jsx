import { View, ScrollView } from 'react-native';
import { ModalApp } from './modal';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { ESTADOS_PEDIDO_LABELS } from '@/constants';

export function ModalDetallePedido({
    visible,
    onClose,
    pedidoActual,
    mesaActual,
    onRespuestaPedido,
    onModificarPedido,
    onPedirCuenta,
    actualizandoPedido,
}) {
    if (!pedidoActual) return null;

    const estadoLegible = ESTADOS_PEDIDO_LABELS[pedidoActual.estado] || 'En revisión';
    const total = pedidoActual.pedido_items?.reduce(
        (acc, item) => acc + ((item.precio_unitario || item.productos?.precio || 0) * item.cantidad),
        0
    );

    // ✅ Incluir 'rechazado' como estado que requiere acción del cliente
    const requiresAction = ['entregado', 'listo', 'cancelado', 'rechazado', 'recibido'].includes(pedidoActual.estado);

    return (
        <ModalApp
            visible={visible}
            onClose={onClose}
            title="Detalle del Pedido"
            showAcceptButton={!requiresAction}
            acceptText="Cerrar"
            onAccept={onClose}
        >
            <View className="mb-4">
                <View className="flex-row justify-between items-center mb-2">
                    <TextApp className="text-primary-200">Mesa:</TextApp>
                    <TextApp className="font-bold text-bone-100">
                        #{mesaActual || pedidoActual.mesa_numero || 'Asignada'}
                    </TextApp>
                </View>

                <View className="flex-row justify-between items-center mb-4">
                    <TextApp className="text-primary-200">Estado:</TextApp>
                    <TextApp className="font-bold text-accent-400">{estadoLegible}</TextApp>
                </View>

                <View className="bg-primary-800 rounded-xl p-3 mb-4 border border-primary-500/30">
                    <TextApp className="text-sm font-bold text-primary-100 mb-2">Productos:</TextApp>
                    <ScrollView className="max-h-40">
                        {pedidoActual.pedido_items?.map((item, idx) => (
                            <View key={idx} className="flex-row justify-between mb-1.5">
                                <TextApp className="text-xs text-bone-200 flex-1 pr-2">
                                    {item.cantidad}x {item.productos?.nombre}
                                </TextApp>
                                <TextApp className="text-xs text-primary-300">
                                    ${((item.precio_unitario || item.productos?.precio || 0) * item.cantidad).toFixed(2)}
                                </TextApp>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {total > 0 && (
                    <View className="flex-row justify-between items-center mb-4 border-t border-primary-500/30 pt-3">
                        <TextApp className="font-bold text-primary-200">Total:</TextApp>
                        <TextApp className="font-bold text-accent-400">${total.toFixed(2)}</TextApp>
                    </View>
                )}

                {/* ACCIONES DEL MODAL SEGÚN EL ESTADO */}

                {/* ✅ Entregado: confirmar o rechazar recepción */}
                {['entregado'].includes(pedidoActual.estado) && (
                    <View className="flex-row gap-2 mt-2">
                        <CustomButton
                            textContent="Recibido ✓"
                            variant="primary"
                            containerClassName="flex-1"
                            onPress={() => onRespuestaPedido('confirmado')}
                            loading={actualizandoPedido === 'confirmado'}
                        />
                        <CustomButton
                            textContent="Rechazar"
                            variant="danger"
                            containerClassName="flex-1"
                            onPress={() => onRespuestaPedido('rechazado')}
                            loading={actualizandoPedido === 'rechazado'}
                        />
                    </View>
                )}

                {/* ✅ Recibido: Pedir la cuenta */}
                {['recibido'].includes(pedidoActual.estado) && onPedirCuenta && (
                    <View className="mt-2">
                        <CustomButton
                            textContent="Pedir la Cuenta 💳"
                            variant="primary"
                            onPress={onPedirCuenta}
                        />
                    </View>
                )}

                {/* ✅ Cancelado o Rechazado por el mozo: modificar pedido */}
                {['cancelado', 'rechazado'].includes(pedidoActual.estado) && (
                    <View className="mt-2">
                        <CustomButton
                            textContent="Modificar Pedido"
                            variant="primary"
                            onPress={onModificarPedido}
                        />
                        <TextApp className="text-[10px] text-center text-primary-300 mt-2">
                            Se enviarán estos productos a tu carrito para que puedas editarlos.
                        </TextApp>
                    </View>
                )}
            </View>
        </ModalApp>
    );
}