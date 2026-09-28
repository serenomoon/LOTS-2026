// constants/roles.js
// Metadatos, emojis, subtítulos y rutas por rol en el sistema.
import React from 'react';
import { FontAwesome6 } from '@expo/vector-icons';

const tailwindConfig = require('../tailwind.config');
const { colors } = tailwindConfig.theme.extend;

export const ROLE_EMOJIS = {
  admin: 'crown',
  dueno: 'crown',
  supervisor: 'user-shield',
  cocinero: 'utensils',
  mozo: 'bell-concierge',
  bartender: 'beer-mug-empty',
  metre: 'clipboard-list',
  cliente: 'user',
  cliente_anonimo: 'user-secret',
};

export const DEFAULT_ROLE_SUBTITLES = {
  admin: 'PANEL DE ADMINISTRACIÓN',
  dueno: 'PANEL DE ADMINISTRACIÓN',
  supervisor: 'GESTIÓN DE SUPERVISIÓN',
  cocinero: 'PANEL DE COCINA',
  mozo: 'GESTIÓN DE PEDIDOS',
  bartender: 'BARRA DE BEBIDAS',
  metre: 'GESTIÓN DE RECEPCIÓN',
  cliente: 'EXPERIENCIA RESTOBAR',
};

export const ROLE_NOTIFICATION_ROUTES = {
  admin: '/(admin)/notificaciones',
  dueno: '/(admin)/notificaciones',
  supervisor: '/(admin)/notificaciones',
  cocinero: '/(cocina)/notificaciones',
  mozo: '/(mozo)/notificaciones',
  bartender: '/(bartender)/notificaciones',
  metre: '/(metre)/notificaciones',
  cliente: '/(cliente)/cliente_home/notificaciones',
};

export const ROLE_INITIAL_ROUTES = {
  admin: '/(admin)/aprobaciones/',
  dueno: '/(admin)/aprobaciones/',
  supervisor: '/(admin)/aprobaciones/',
  metre: '/(metre)/lista_espera/',
  mozo: '/(mozo)/pedidos/',
  cocinero: '/(cocina)/comidas_pendientes/',
  bartender: '/(bartender)/bebidas_pendientes/',
  cliente: '/(cliente)/cliente_home/',
};

export const ROLE_HOME_ROUTES = {
  admin: '/(admin)',
  dueno: '/(admin)',
  supervisor: '/(admin)',
  cocinero: '/(cocina)',
  mozo: '/(mozo)',
  bartender: '/(bartender)',
  metre: '/(metre)',
  cliente: '/(cliente)',
  cliente_anonimo: '/(cliente)',
};

export const ROLES_ASIGNABLES = [
  { id: 'cocinero', label: 'Cocinero', icon: 'utensils' },
  { id: 'bartender', label: 'Bartender', icon: 'beer-mug-empty' },
  { id: 'mozo', label: 'Mozo', icon: 'bell-concierge' },
  { id: 'metre', label: 'Metre', icon: 'clipboard-list' },
];

export const ROL_CONFIG = {
  admin: { label: 'Administrador', icon: 'shield', color: colors.primary[400] },
  dueno: { label: 'Dueño', icon: 'crown', color: colors.warning.DEFAULT },
  supervisor: { label: 'Supervisor', icon: 'user-shield', color: colors.info.DEFAULT },
  metre: { label: 'Metre', icon: 'clipboard-list', color: colors.accent[500] },
  mozo: { label: 'Mozo', icon: 'bell-concierge', color: colors.secondary[500] },
  cocinero: { label: 'Cocinero', icon: 'utensils', color: colors.error.DEFAULT },
  bartender: { label: 'Cantinero', icon: 'beer-mug-empty', color: colors.warning.DEFAULT },
};

export const ROLE_ICON_NAMES = {
  dueno: 'dollar-sign',
  supervisor: 'id-card',
  metre: 'stopwatch',
  mozo: 'qrcode',
  cocinero: 'utensils',
  cantinero: 'beer-mug-empty',
  cliente: 'user',
};

export const getPerfilIcon = (nombre, size = 18, color = colors.bone[100]) => {
  const key = (nombre || '').toLowerCase().replace(/ñ/g, 'n').trim();
  const iconName = ROLE_ICON_NAMES[key] || 'user';
  return <FontAwesome6 name={iconName} size={size} color={color} />;
};

export const ROLES_STYLES = {
  admin: { color: '#8FD943', bg: 'bg-accent-500/20', border: 'border-accent-500', icon: 'crown', label: 'Dueño' },
  dueno: { color: '#8FD943', bg: 'bg-accent-500/20', border: 'border-accent-500', icon: 'crown', label: 'Dueño' },
  supervisor: { color: '#8FD943', bg: 'bg-accent-500/20', border: 'border-accent-500', icon: 'user-tie', label: 'Supervisor' },
  metre: { color: '#2b9e82', bg: 'bg-secondary-500/20', border: 'border-secondary-500', icon: 'stopwatch', label: 'Metre' },
  mozo: { color: '#2b9e82', bg: 'bg-secondary-500/20', border: 'border-secondary-500', icon: 'qrcode', label: 'Mozo' },
  cocinero: { color: '#F59E0B', bg: 'bg-yellow-500/20', border: 'border-yellow-500', icon: 'utensils', label: 'Cocinero' },
  bartender: { color: '#9A46CB', bg: 'bg-primary-500/20', border: 'border-primary-500', icon: 'beer-mug-empty', label: 'Cantinero' },
  cliente: { color: '#3B82F6', bg: 'bg-blue-500/20', border: 'border-blue-500', icon: 'user', label: 'Cliente' },
  cliente_anonimo: { color: '#9CA3AF', bg: 'bg-gray-500/20', border: 'border-gray-500', icon: 'user-secret', label: 'Cliente Anónimo' },
};

export const ROLES_CONFIG = {
  dueno: {
    label: "Admin",
    permisos: ['todos']
  },
  admin: {
    label: "Admin",
    permisos: ['todos']
  },
  supervisor: {
    label: "Supervisor",
    permisos: ['ver_empleados', 'crear_empleados']
  },
  cocinero: {
    label: "Cocinero",
    permisos: ['ver_platos', 'crear_platos']
  },
  bartender: {
    label: "Bartender",
    permisos: ['ver_bebidas', 'crear_bebidas']
  },
  mozo: {
    label: "Mozo",
    permisos: ['tomar_pedidos', 'ver_mesas']
  },
  metre: {
    label: "Metre",
    permisos: ['ver_mesas', 'gestionar_mesas']
  },
  cliente: {
    label: "Cliente",
    permisos: ['ver_menu', 'hacer_pedidos']
  },
  cliente_anonimo: {
    label: "Cliente Anónimo",
    permisos: ['ver_menu', 'hacer_pedidos']
  }
};


