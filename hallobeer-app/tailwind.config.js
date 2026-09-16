/**
 * HalloBeer — tailwind.config.js
 * Pensado para React Native + NativeWind (usa la misma sintaxis que Tailwind v3 web).
 *
 * Paleta derivada del logo (violeta + verde neón, temática Halloween/esqueleto)
 * y de la pantalla de login ya diseñada.
 */

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./constants/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",

  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // ── Violeta principal (del anillo del logo y fondo del login) ──
        primary: {
          50: "#F4E9FB",
          100: "#E5C9F5",
          200: "#CD9AEA",
          300: "#B56FDD",
          400: "#9A46CB",
          500: "#832DB0", // base de marca
          600: "#6B2390", // fondo de pantalla sugerido (background.DEFAULT)
          700: "#551B73", // superficies / cards (surface)
          800: "#3E1454", // solo para acentos puntuales, NO como fondo grande
          900: "#280C36", // reservado a sombras/overlays, evitar como bg
        },

        // ── Verde (texto "HalloBeer" del logo + botón del login) ──
        secondary: {
          50: "#E9FBF3",
          100: "#C6F4DE",
          200: "#91E8BE",
          300: "#5AD89E",
          400: "#33C289",
          500: "#1FA372", // base de marca (cerca del botón "Ingresar" secundario)
          600: "#178363",
          700: "#146850",
          800: "#124F3F",
          900: "#0D3830",
        },

        // ── Verde lima/neón (contorno del texto del logo, para highlights, CTAs, badges) ──
        accent: {
          300: "#C6F27E",
          400: "#A9E85E",
          500: "#8FD943", // acento vivo, botones de acción rápida / ingreso rápido
          600: "#73BE2E",
          700: "#5A9922",
        },

        // ── Hueso / crema (color del cráneo del logo — para texto e íconos sobre fondo violeta) ──
        bone: {
          100: "#FBF4E6",
          200: "#F5E7CE",
          300: "#EAD6AE",
          400: "#DCC08A",
        },

        // ── Semánticos estándar (validaciones, errores, notificaciones) ──
        success: {
          DEFAULT: "#22C55E",
          light: "#86EFAC",
          dark: "#15803D",
        },
        error: {
          DEFAULT: "#EF4444",
          light: "#FCA5A5",
          dark: "#B91C1C",
        },
        warning: {
          DEFAULT: "#F59E0B",
          light: "#FCD34D",
          dark: "#B45309",
        },
        info: {
          DEFAULT: "#3B82F6",
          light: "#93C5FD",
          dark: "#1D4ED8",
        },

        // ── Alias semánticos de superficie (evitan hardcodear primary.X en toda la app) ──
        background: {
          DEFAULT: "#6B2390", // primary.600
          surface: "#551B73", // primary.700 — cards, modales, inputs
        },
      },
      fontFamily: {
        sans: ["Nunito_400Regular", "sans-serif"],
        body: ["Nunito_400Regular", "sans-serif"],
        medium: ["Nunito_600SemiBold", "sans-serif"],
        bold: ["Nunito_700Bold", "sans-serif"],
        extrabold: ["Nunito_800ExtraBold", "sans-serif"],
        black: ["Nunito_900Black", "sans-serif"],
        display: ["Creepster_400Regular", "sans-serif"],
        fredoka: ["Fredoka_700Bold", "sans-serif"],
        "fredoka-light": ["Fredoka_300Light", "sans-serif"],
        "fredoka-regular": ["Fredoka_400Regular", "sans-serif"],
        "fredoka-medium": ["Fredoka_500Medium", "sans-serif"],
        "fredoka-semibold": ["Fredoka_600SemiBold", "sans-serif"],
        "fredoka-bold": ["Fredoka_700Bold", "sans-serif"],
      },
    },
  },
  plugins: [],
};
