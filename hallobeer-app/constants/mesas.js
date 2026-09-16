// constants/mesas.js
// Centralización de metadatos, íconos y configuraciones por tipo de mesa.

const tailwindConfig = require('../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

export const TIPOS_MESA_CONFIG = {
  vip: { label: 'VIP', icon: 'star', color: colors.warning.DEFAULT },
  estandar: { label: 'Estándar', icon: 'chair', color: colors.info.DEFAULT },
  movilidad_reducida: { label: 'Movilidad Reducida', icon: 'wheelchair', color: colors.secondary[500] },
};

export const TIPOS_MESA_LISTA = [
  { id: 'vip', label: 'VIP', icon: 'star' },
  { id: 'estandar', label: 'Estándar', icon: 'chair' },
  { id: 'movilidad_reducida', label: 'Movilidad Reducida', icon: 'wheelchair' },
];

export const getTipoMesaInfo = (tipo) => {
  const key = (tipo || '').toLowerCase().trim();
  return TIPOS_MESA_CONFIG[key] || TIPOS_MESA_CONFIG.estandar;
};
