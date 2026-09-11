/**
 * HalloBeer — Configuración Unificada para Barras de Navegación (Tabs)
 * 
 * Lee DIRECTAMENTE de tailwind.config.js para garantizar que exista
 * UNA SOLA FUENTE DE VERDAD en toda la aplicación (Single Source of Truth).
 */

const tailwindConfig = require('../tailwind.config');
const { colors, fontFamily } = tailwindConfig.theme.extend;

export const DEFAULT_TAB_ICON_SIZE = 22;

export const getTabScreenOptions = () => ({
  headerShown: false,
  tabBarActiveTintColor: colors.accent[500],
  tabBarInactiveTintColor: colors.primary[300],

  tabBarLabelStyle: {
    fontFamily: fontFamily.bold[0],
    fontSize: 13,
    fontWeight: 'bold',
  },

  tabBarStyle: {
    backgroundColor: colors.primary[700],
    borderTopColor: colors.accent[500],
    paddingBottom: 6,
    paddingTop: 4,
    height: 64,
  },

  headerStyle: {
    backgroundColor: colors.primary[700],
  },

  headerTintColor: colors.accent[500],
});

// Alias compatible para exportación directa
export const DEFAULT_TAB_SCREEN_OPTIONS = getTabScreenOptions();
