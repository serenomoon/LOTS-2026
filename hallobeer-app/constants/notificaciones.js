/**
 * 🔔 constants/notificaciones.js — Mapeos de íconos y colores para notificaciones
 */
const tailwindConfig = require('../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

export const NOTIFICATION_TYPE_ICONS = {
  mesa_asignada: { icon: 'chair', color: colors.accent[500] },
  pedido_listo: { icon: 'bell-concierge', color: colors.warning.DEFAULT },
  nuevo_cliente: { icon: 'user-plus', color: colors.info.DEFAULT },
  cuenta_aprobada: { icon: 'check-circle', color: '#10B981' },
  nuevo_pedido: { icon: 'receipt', color: colors.accent[500] },
  general: { icon: 'bell', color: '#9ca3af' },
};

export function getIconoTipoNotificacion(tipo) {
  return NOTIFICATION_TYPE_ICONS[tipo] || NOTIFICATION_TYPE_ICONS.general;
}
