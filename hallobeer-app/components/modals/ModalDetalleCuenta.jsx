import React from 'react';
import { Modal, View, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';

export function ModalDetalleCuenta({
  visible,
  onClose,
  pedido,
  propinaPorcentaje = 0,
  onConfirmarPago,
  onChangePropina,
  loading = false,
}) {
  if (!pedido) return null;

  const round2 = (num) => Math.round((Number(num || 0) + Number.EPSILON) * 100) / 100;

  const items = pedido.pedido_items || [];
  const subtotal = round2(pedido.total || 0);

  // Descuento de juegos
  const descuentoPorcentaje = round2(pedido.descuento_porcentaje || 0);
  const descuentoMonto = round2(subtotal * (descuentoPorcentaje / 100));
  const subtotalConDescuento = round2(Math.max(0, subtotal - descuentoMonto));

  // Propina
  const pctPropinaEfectiva = round2(propinaPorcentaje ?? pedido?.propina ?? pedido?.propina_porcentaje ?? 0);
  const propinaMonto = round2(subtotalConDescuento * (pctPropinaEfectiva / 100));
  const totalFinal = round2(subtotalConDescuento + propinaMonto);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/85 justify-end z-50 mb-5">
        <View className="bg-primary-900 border-t-2 border-accent-500 rounded-t-3xl p-6 max-h-[85%] shadow-2xl">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-4 mb-4 border-b border-primary-500/30">
            <View className="flex-row items-center">
              <View className="w-11 h-11 rounded-2xl bg-accent-500/20 items-center justify-center mr-3 border border-accent-500/40">
                <FontAwesome6 name="file-invoice-dollar" size={22} color="#8FD943" />
              </View>
              <View>
                <TextApp className="text-2xl font-black text-white">Detalle de la Cuenta</TextApp>
                <TextApp style={{ fontSize: 14, color: '#F5E7CE' }} className="font-semibold">
                  Mesa #{pedido?.mesa_numero || (pedido?.mesa_id ? 'Asignada' : '?')} • Resumen de Consumos
                </TextApp>
              </View>
            </View>

            <TouchableOpacity onPress={onClose} className="p-2 bg-primary-800 rounded-full">
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {/* LISTA DE ÍTEMS DE CONSUMO */}
            <TextApp style={{ fontSize: 14, color: '#FBF4E6' }} className="font-extrabold uppercase tracking-wider mb-2">
              Productos consumidos:
            </TextApp>

            <View className="bg-primary-800/80 border border-primary-500/30 rounded-2xl p-4 mb-4 max-h-60">
              <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                {items.map((item, index) => {
                  const prod = item.productos || item.producto || {};
                  const precio = parseFloat(item.precio_unitario || prod.precio || 0);
                  const itemTotal = precio * item.cantidad;

                  return (
                    <View
                      key={`${prod.id || index}`}
                      className="flex-row justify-between items-center py-2 border-b border-primary-500/15 last:border-b-0"
                    >
                      <View className="flex-1 mr-3">
                        <TextApp className="text-bone-100 text-base font-bold" numberOfLines={1}>
                          {prod.nombre || 'Producto'}
                        </TextApp>
                        <TextApp className="text-bone-300 text-xs font-semibold">
                          ${precio.toLocaleString('es-AR', { minimumFractionDigits: 2 })} x {item.cantidad}
                        </TextApp>
                      </View>
                      <TextApp className="text-accent-400 text-base font-black">
                        ${itemTotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </TextApp>
                    </View>
                  );
                })}
              </ScrollView>
            </View>

            {/* RESUMEN DE CÁLCULO */}
            <View className="bg-primary-800/90 border border-primary-500/40 rounded-2xl p-4 mb-6 space-y-2">
              {/* Subtotal */}
              <View className="flex-row justify-between items-center py-1">
                <TextApp style={{ fontSize: 16, color: '#F5E7CE' }} className="font-bold">Subtotal Consumo</TextApp>
                <TextApp className="text-white text-lg font-bold">
                  ${subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </TextApp>
              </View>

              {/* Descuento de juegos */}
              {descuentoPorcentaje > 0 && (
                <View className="flex-row justify-between items-center py-1 border-t border-primary-500/20">
                  <View className="flex-row items-center">
                    <FontAwesome6 name="gamepad" size={16} color="#8FD943" style={{ marginRight: 6 }} />
                    <TextApp style={{ fontSize: 16, color: '#8FD943' }} className="font-extrabold">
                      Descuento Juegos ({descuentoPorcentaje}%)
                    </TextApp>
                  </View>
                  <TextApp className="text-accent-400 text-lg font-black">
                    -${descuentoMonto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                  </TextApp>
                </View>
              )}

              {/* Propina */}
              <View className="flex-row justify-between items-center py-2 border-t border-primary-500/20">
                <View className="flex-col">
                  <View className="flex-row items-center">
                    <FontAwesome6 name="coins" size={16} color="#F59E0B" style={{ marginRight: 6 }} />
                    <TextApp style={{ fontSize: 16, color: '#F59E0B' }} className="font-extrabold">
                      Propina ({pctPropinaEfectiva}%)
                    </TextApp>
                  </View>
                  {onChangePropina && (
                    <TouchableOpacity onPress={onChangePropina} className="mt-1">
                      <TextApp className="text-accent-400 text-xs font-bold underline">Cambiar propina (Escanear QR)</TextApp>
                    </TouchableOpacity>
                  )}
                </View>
                <TextApp className="text-yellow-400 text-lg font-black">
                  +${propinaMonto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </TextApp>
              </View>

              {/* TOTAL FINAL */}
              <View className="flex-row justify-between items-center pt-3 mt-2 border-t-2 border-primary-500/40">
                <TextApp className="text-white text-xl font-black">TOTAL A PAGAR</TextApp>
                <TextApp className="text-accent-500 text-3xl font-black">
                  ${totalFinal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </TextApp>
              </View>
            </View>

            {/* BOTÓN CONFIRMAR Y PAGAR */}
            <CustomButton
              textContent="Confirmar y Pagar"
              variant="primary"
              size="lg"
              loading={loading}
              icon={<FontAwesome6 name="credit-card" size={20} color="#280C36" />}
              onPress={() => onConfirmarPago(propinaPorcentaje, pedido.id)}
              containerClassName="rounded-2xl shadow-xl mb-2"
              textClassName="font-black text-lg"
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
