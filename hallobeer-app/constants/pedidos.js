// constants/pedidos.js
// Centralización de tipos de sector, estados de pedido, etiquetas e insignias visuales.

export const SECTORES = {
  PLATO: 'plato',
  BEBIDA: 'bebida',
};

export const ESTADOS_PEDIDO = {
  PENDIENTE: 'pendiente',
  CONFIRMADO: 'confirmado',
  EN_PREPARACION: 'en_preparacion',
  LISTO: 'listo',
  ENTREGADO: 'entregado',
  COBRADO: 'cobrado',
  CANCELADO: 'cancelado',
};

export const ESTADOS_PEDIDO_LABELS = {
  [ESTADOS_PEDIDO.PENDIENTE]: 'Pendiente',
  [ESTADOS_PEDIDO.CONFIRMADO]: 'Pedido confirmado',
  [ESTADOS_PEDIDO.EN_PREPARACION]: 'En preparación',
  [ESTADOS_PEDIDO.LISTO]: 'Listo para entregar',
  [ESTADOS_PEDIDO.ENTREGADO]: 'Pedido entregado',
  [ESTADOS_PEDIDO.COBRADO]: 'Cuenta cobrada',
  'recibido': 'Terminado',
  [ESTADOS_PEDIDO.CANCELADO]: 'Pedido rechazado',
};

export const ESTADOS_PEDIDO_BADGES = {
  [ESTADOS_PEDIDO.PENDIENTE]: '🟡 Pendiente de confirmación',
  [ESTADOS_PEDIDO.CONFIRMADO]: '✅ Confirmado por cliente',
  [ESTADOS_PEDIDO.EN_PREPARACION]: '👨‍🍳 En preparación',
  [ESTADOS_PEDIDO.LISTO]: '🟢 Listo para servir en mesa',
  [ESTADOS_PEDIDO.ENTREGADO]: '✅ Pedido entregado',
  [ESTADOS_PEDIDO.COBRADO]: '💳 Cuenta cobrada',
  [ESTADOS_PEDIDO.CANCELADO]: '❌ Pedido rechazado',
};
