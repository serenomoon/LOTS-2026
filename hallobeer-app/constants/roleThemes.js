// constants/roleThemes.js
// Configuración de temas cromáticos y estilos de tarjetas según el rol.

export const ROLE_THEMES = {
  dueno: {
    active: 'bg-amber-700/95 border-2 border-amber-300 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-amber-900/60 border border-amber-400/40 opacity-70 scale-90',
    badge: 'bg-amber-400/30',
    text: 'text-amber-300',
  },
  supervisor: {
    active: 'bg-purple-700/95 border-2 border-purple-300 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-purple-900/60 border border-purple-400/40 opacity-70 scale-90',
    badge: 'bg-purple-400/30',
    text: 'text-purple-300',
  },
  metre: {
    active: 'bg-emerald-700/95 border-2 border-emerald-300 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-emerald-900/60 border border-emerald-400/40 opacity-70 scale-90',
    badge: 'bg-emerald-400/30',
    text: 'text-emerald-300',
  },
  mozo: {
    active: 'bg-sky-700/95 border-2 border-sky-300 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-sky-900/60 border border-sky-400/40 opacity-70 scale-90',
    badge: 'bg-sky-400/30',
    text: 'text-sky-300',
  },
  cocinero: {
    active: 'bg-orange-700/95 border-2 border-orange-300 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-orange-900/60 border border-orange-400/40 opacity-70 scale-90',
    badge: 'bg-orange-400/30',
    text: 'text-orange-300',
  },
  cantinero: {
    active: 'bg-indigo-700/95 border-2 border-indigo-300 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-indigo-900/60 border border-indigo-400/40 opacity-70 scale-90',
    badge: 'bg-indigo-400/30',
    text: 'text-indigo-300',
  },
  cliente: {
    active: 'bg-secondary-600/95 border-2 border-accent-400 shadow-2xl scale-105 opacity-100',
    inactive: 'bg-secondary-900/60 border border-accent-400/40 opacity-70 scale-90',
    badge: 'bg-accent-500/30',
    text: 'text-accent-400',
  },
};

export const getRoleTheme = (nombre) => {
  const key = (nombre || '').toLowerCase().replace(/ñ/g, 'n').trim();
  return ROLE_THEMES[key] || ROLE_THEMES.cliente;
};
