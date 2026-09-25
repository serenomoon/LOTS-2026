const tailwindConfig = require('../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

export const OPCIONES_EXPERIENCIA = [
  { id: 'excelente', label: 'Excelente' },
  { id: 'bueno', label: 'Bueno' },
  { id: 'regular', label: 'Regular' },
  { id: 'malo', label: 'Malo' }
];

export const TIPOS_GRAFICO_ESTADISTICAS = {
  BARRAS: 'barras',
  TORTA: 'torta',
  LINEA: 'linea'
};

export const DIAS_SEMANA_NOMBRES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const ENCUESTAS_THEME_COLORS = {
  STAR_ACTIVE: colors.warning.DEFAULT,
  STAR_INACTIVE: colors.primary[700],

  CHART_BG: colors.primary[800],
  CHART_TEXT: colors.bone[100],
  CHART_STROKE: colors.primary[200],

  PIE_EXCELENTE: colors.primary[200],
  PIE_BUENO: colors.accent[500],
  PIE_REGULAR: colors.warning.DEFAULT,
  PIE_MALO: colors.error.DEFAULT
};

export const CHART_CONFIG_THEME = {
  backgroundGradientFrom: '#3E1454',
  backgroundGradientTo: '#3E1454',
  color: (opacity = 1) => `rgba(143, 217, 67, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(251, 244, 230, ${opacity})`,
  strokeWidth: 3,
  barPercentage: 0.65,
  decimalPlaces: 0,
  propsForDots: {
    r: '5',
    strokeWidth: '2',
    stroke: '#8FD943',
  },
};
