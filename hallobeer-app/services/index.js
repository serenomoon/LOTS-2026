/**
 * 📦 services/index.js — Barrel Export de Servicios para HalloBeer
 * 
 * Permite importar cualquier servicio desde una sola línea limpia:
 * import { registerForPushNotificationsAsync, subscribeToRealtimeNotifications, confirmarPedido } from '../services';
 */

// Pedidos
export * from './pedidos/pedidoClienteService';
export * from './pedidos/pedidoPreparacionService';
export * from './pedidos/pedidoMozoService';

// Mesas
export * from './mesas/mesaService';
export * from './mesas/asignacionMesaService';

// Usuarios
export * from './usuarios/clienteService';
export * from './usuarios/clienteRegistroService';
export * from './usuarios/clienteAprobacionService';
export * from './usuarios/empleadoService';
export * from './usuarios/perfilService';

// Notificaciones
export * from './notificaciones/pushService';
export * from './notificaciones/notificacionService';
export * from './notificaciones/historialNotificacionesService';

// Productos
export * from './productos/productoService';

// Chat & Realtime
export * from './chat/chatService';
export * from './chat/realtimeService';

// Encuestas
export * from './encuestas/encuestaService';

// Storage
export * from './storage/storageService';
