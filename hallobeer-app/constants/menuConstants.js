import { Dimensions } from 'react-native';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

export const SCREEN_HEIGHT_CONST = SCREEN_HEIGHT;
export const SCREEN_WIDTH_CONST = SCREEN_WIDTH;

// 👈 Ajustá estos valores para controlar cuánto se ve de las cards vecinas
export const CARD_HEIGHT = SCREEN_HEIGHT - 260;
export const CARD_GAP = 12;
export const SNAP_INTERVAL = CARD_HEIGHT + CARD_GAP;

export const FILTROS_MENU = [
  { id: 'todos', label: 'Todo', icon: 'layer-group' },
  { id: 'plato', label: 'Comidas', icon: 'utensils' },
  { id: 'bebida', label: 'Bebidas', icon: 'wine-glass' },
];