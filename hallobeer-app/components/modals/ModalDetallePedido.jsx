import { View, ScrollView } from 'react-native';
import { useEffect, useRef } from 'react';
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
    const estadoAnterior = useRef(pedidoActual?.estado);

    useEffect(() => {
        if (!visible) {
            estadoAnterior.current = pedidoActual?.estado;
            return;
        }

        // Si estaba en 'pago_solicitado' y ahora cambió a otra cosa (ej: 'pagado' o devuelto a 'recibido')
        if (estadoAnterior.current === 'pago_solicitado' && pedidoActual?.estado !== 'pago_solicitado') {
            onClose();
        }

        // Caso de seguridad: si de repente es 'pagado'
        if (pedidoActual?.estado === 'pagado') {
            onClose();
        }

        estadoAnterior.current = pedidoActual?.estado;
    }, [visible, pedidoActual?.estado, onClose]);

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
            titleClassName="text-3xl font-black text-bone-100 mb-4 text-center"
            showAcceptButton={!requiresAction}
            acceptText="Cerrar"
            acceptTextClassName="text-xl font-black text-primary-950"
            onAccept={onClose}
        >
            <View className="mb-2">
                <View className="flex-row justify-between items-center py-1.5 mb-1">
                    <TextApp className="text-lg text-primary-200 font-semibold">Mesa:</TextApp>
                    <TextApp className="text-xl font-bold text-bone-100">
                        #{mesaActual || pedidoActual.mesa_numero || 'Asignada'}
                    </TextApp>
                </View>

                <View className="flex-row justify-between items-center py-1.5 mb-3">
                    <TextApp className="text-lg text-primary-200 font-semibold">Estado:</TextApp>
                    <TextApp className="text-xl font-black text-accent-400">{estadoLegible}</TextApp>
                </View>

                <View className="bg-primary-900/90 rounded-2xl p-4 mb-4 border border-primary-500/30">
                    <TextApp className="text-lg font-bold text-bone-100 mb-2">Productos:</TextApp>
                    <ScrollView className="max-h-56" nestedScrollEnabled={true} showsVerticalScrollIndicator={true}>
                        {pedidoActual.pedido_items?.map((item, idx) => (
                            <View key={idx} className="flex-row justify-between items-center py-2 border-b border-primary-500/10 last:border-b-0">
                                <TextApp className="text-lg text-bone-100 font-semibold flex-1 pr-2">
                                    {item.cantidad}x {item.productos?.nombre}
                                </TextApp>
                                <TextApp className="text-lg font-black text-accent-400">
                                    ${((item.precio_unitario || item.productos?.precio || 0) * item.cantidad).toFixed(2)}
                                </TextApp>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {total > 0 && (
                    <View className="flex-row justify-between items-center mb-4 border-t border-primary-500/30 pt-3">
                        <TextApp className="text-2xl font-bold text-bone-100">Total:</TextApp>
                        <TextApp className="text-3xl font-black text-accent-400">${total.toFixed(2)}</TextApp>
                    </View>
                )}

                {/* ACCIONES DEL MODAL SEGÚN EL ESTADO */}

                {/* ✅ Entregado: confirmar o rechazar recepción */}
                {['entregado'].includes(pedidoActual.estado) && (
                    <View className="flex-row gap-2 mt-2">
                        <CustomButton
                            textContent="Recibido ✓"
                            variant="primary"
                            size="lg"
                            containerClassName="flex-1"
                            textClassName="text-lg font-black text-primary-950"
                            onPress={() => onRespuestaPedido('confirmado')}
                            loading={actualizandoPedido === 'confirmado'}
                        />
                        <CustomButton
                            textContent="Rechazar"
                            variant="danger"
                            size="lg"
                            containerClassName="flex-1"
                            textClassName="text-lg font-bold text-white"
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
                            size="lg"
                            textClassName="text-lg font-black text-primary-950"
                            onPress={onModificarPedido}
                        />
                        <TextApp className="text-sm text-center text-primary-300 mt-2 font-medium">
                            Se enviarán estos productos a tu carrito para que puedas editarlos.
                        </TextApp>
                    </View>
                )}
            </View>
        </ModalApp>
    );
}