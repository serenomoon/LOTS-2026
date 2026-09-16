// constants/roleThemes.js
// Configuración de temas cromáticos y estilos de tarjetas según el rol.

export const ROLE_THEMES = {
  dueno: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-amber-400/30',
    text: 'text-amber-300',
    activeStyle: { backgroundColor: '#b45309', borderColor: '#fcd34d' },
    inactiveStyle: { backgroundColor: '#451a03', borderColor: '#f59e0b', opacity: 0.7 },
  },
  supervisor: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-purple-400/30',
    text: 'text-purple-300',
    activeStyle: { backgroundColor: '#7e22ce', borderColor: '#d8b4fe' },
    inactiveStyle: { backgroundColor: '#3b0764', borderColor: '#c084fc', opacity: 0.7 },
  },
  metre: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-emerald-400/30',
    text: 'text-emerald-300',
    activeStyle: { backgroundColor: '#047857', borderColor: '#6ee7b7' },
    inactiveStyle: { backgroundColor: '#022c22', borderColor: '#34d399', opacity: 0.7 },
  },
  mozo: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-sky-400/30',
    text: 'text-sky-300',
    activeStyle: { backgroundColor: '#0284c7', borderColor: '#7dd3fc' },
    inactiveStyle: { backgroundColor: '#082f49', borderColor: '#38bdf8', opacity: 0.7 },
  },
  cocinero: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-orange-400/30',
    text: 'text-orange-300',
    activeStyle: { backgroundColor: '#c2410c', borderColor: '#fdba74' },
    inactiveStyle: { backgroundColor: '#431407', borderColor: '#fb923c', opacity: 0.7 },
  },
  cantinero: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-indigo-400/30',
    text: 'text-indigo-300',
    activeStyle: { backgroundColor: '#4338ca', borderColor: '#a5b4fc' },
    inactiveStyle: { backgroundColor: '#1e1b4b', borderColor: '#818cf8', opacity: 0.7 },
  },
  cliente: {
    active: 'border-2 shadow-2xl scale-105 opacity-100',
    inactive: 'border opacity-70 scale-90',
    badge: 'bg-accent-500/30',
    text: 'text-accent-400',
    activeStyle: { backgroundColor: '#178363', borderColor: '#8FD943' },
    inactiveStyle: { backgroundColor: '#0D3830', borderColor: '#5A9922', opacity: 0.7 },
  },
};

export const getRoleTheme = (nombre) => {
  const key = (nombre || '').toLowerCase().replace(/ñ/g, 'n').trim();
  return ROLE_THEMES[key] || ROLE_THEMES.cliente;
};
