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
  RECHAZADO: 'rechazado',
  RECIBIDO: 'recibido',
  PAGO_SOLICITADO: 'pago_solicitado',
  SOLICITADO_PAGO: 'pago_solicitado',
  PAGADO: 'pagado',
};

export const ESTADOS_PEDIDO_LABELS = {
  [ESTADOS_PEDIDO.PENDIENTE]: 'Pendiente',
  [ESTADOS_PEDIDO.CONFIRMADO]: 'Pedido confirmado',
  [ESTADOS_PEDIDO.EN_PREPARACION]: 'En preparación',
  [ESTADOS_PEDIDO.LISTO]: 'Listo para entregar',
  [ESTADOS_PEDIDO.ENTREGADO]: 'Pedido entregado',
  [ESTADOS_PEDIDO.COBRADO]: 'Cuenta cobrada',
  [ESTADOS_PEDIDO.CANCELADO]: 'Pedido cancelado',
  [ESTADOS_PEDIDO.RECHAZADO]: 'Pedido rechazado',
  [ESTADOS_PEDIDO.RECIBIDO]: 'Terminado',
  [ESTADOS_PEDIDO.PAGO_SOLICITADO]: 'Esperando confirmación del mozo...',
  [ESTADOS_PEDIDO.SOLICITADO_PAGO]: 'Esperando confirmación del mozo...',
  [ESTADOS_PEDIDO.PAGADO]: '¡Pago Acreditado! Mesa Liberada',
};

export const ESTADOS_PEDIDO_BADGES = {
  [ESTADOS_PEDIDO.PENDIENTE]: '🟡 Pendiente de confirmación',
  [ESTADOS_PEDIDO.CONFIRMADO]: '✅ Confirmado por cliente',
  [ESTADOS_PEDIDO.EN_PREPARACION]: '👨‍🍳 En preparación',
  [ESTADOS_PEDIDO.LISTO]: '🟢 Listo para servir en mesa',
  [ESTADOS_PEDIDO.ENTREGADO]: '✅ Pedido entregado',
  [ESTADOS_PEDIDO.COBRADO]: '💳 Cuenta cobrada',
  [ESTADOS_PEDIDO.CANCELADO]: '❌ Pedido cancelado',
  [ESTADOS_PEDIDO.RECHAZADO]: '⚠️ Pedido rechazado',
  [ESTADOS_PEDIDO.RECIBIDO]: '✅ Terminado',
  [ESTADOS_PEDIDO.PAGO_SOLICITADO]: '⏳ Esperando confirmación del mozo...',
  [ESTADOS_PEDIDO.SOLICITADO_PAGO]: '⏳ Esperando confirmación del mozo...',
  [ESTADOS_PEDIDO.PAGADO]: '✅ Pago Acreditado',
};
