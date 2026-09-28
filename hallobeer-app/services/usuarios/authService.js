/**
 * 🔐 authService.js — Módulo Fachada de Autenticación y Perfiles
 *
 * Mantiene la API pública limpia y 100% compatible re-exportando
 * los submódulos especializados:
 *  - perfilService: Gestión de perfiles, roles y sesión base.
 *  - registroClienteService: Flujos de registro (Normal, Express, Anónimo).
 *  - googleAuthService: Autenticación OAuth con Google.
 */

export * from './perfilService';
export * from './registroClienteService';
export * from './googleAuthService';
