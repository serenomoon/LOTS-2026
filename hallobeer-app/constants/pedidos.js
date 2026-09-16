// constants/pedidos.js
// Centralización de tipos de sector y estados de pedido.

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
  pendiente: 'Pendiente',
  confirmado: 'Pedido confirmado',
  en_preparacion: 'En preparación',
  listo: 'Listo para entregar',
  entregado: 'Pedido entregado',
  cobrado: 'Cuenta cobrada',
  cancelado: 'Pedido rechazado',
};
