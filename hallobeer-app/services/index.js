/**
 * 📦 services/index.js — Barrel Export Unificado de Servicios para HalloBeer
 * 
 * Expone toda la API pública de servicios del sistema.
 */

// Pedidos (CQRS: Queries + Commands + Pagos)
export * from './pedidos/pedidoQueryService';
export * from './pedidos/pedidoCommandService';
export * from './pedidos/comandaSectorService';
export * from './pedidos/pagoService';

// Juegos & Gamificación
export * from './juegos/juegoService';

// Mesas
export * from './mesas/mesaService';

// Usuarios & Autenticación
export * from './usuarios/authService';
export * from './usuarios/usuarioGestionService';

// Notificaciones
export * from './infra/pushService';
export * from './notificaciones/notificacionService';
export * from './notificaciones/historialNotificacionesService';

// Productos
export * from './productos/productoService';

// Chat & Realtime
export * from './chat/chatService';
export * from './chat/realtimeService';

// Encuestas
export * from './encuestas/encuestaService';

// Infraestructura
export * from './infra/storageService';
