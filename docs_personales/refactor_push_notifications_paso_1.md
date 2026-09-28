# 🔔 Refactor de Notificaciones Push — Paso 1: Unificación y Deduplicación

**Fecha:** 27 de Septiembre de 2026  
**Proyecto:** HalloBeer TFI 2026  
**Autor / Arquitecto:** Antigravity AI  

---

## 📌 1. Diagnóstico y Problemas Detectados

Antes de iniciar la refactorización, el módulo de notificaciones push presentaba dos comportamientos anómalos severos:

1. **Notificaciones Duplicadas:** Al disparar un evento (ej. cambio de estado de pedido), el usuario recibía 2 o más banners idénticos en el dispositivo.
2. **Notificaciones al Rol Equivocado:** Al cambiar de perfil (ej. de Mozo a Cliente), el dispositivo seguía recibiendo notificaciones destinadas al rol anterior.

### Diagnóstico de Causas Raíz:

1. **Doble Canal de Notificación (Remoto + Local):**
   - El backend realizaba un envío remoto a la API de Expo (`https://exp.host/--/api/v2/push/send`).
   - Al mismo tiempo, el listener de WebSockets en `NotificationContext.js` capturaba el `INSERT` en la base de datos y programaba una notificación local con `Notifications.scheduleNotificationAsync()`, generando dos banners superpuestos en dispositivos físicos.

2. **Duplicidad de Tokens en Arreglos de Envío:**
   - Si dos perfiles en Supabase compartían el mismo `push_token` (por datos pre-cargados o falta de desvinculación previa), los servicios enviaban arreglos `to: [token, token]` sin filtrar duplicados. La API de Expo interpretaba esto como múltiples solicitudes independientes y enviaba múltiples push.

3. **Duplicidad de Servicios:**
   - Existían dos módulos en paralelo realizando peticiones HTTP independientes a Expo:
     - `services/infra/pushService.js`
     - `services/notificaciones/notificacionService.js`

4. **Tabla Obsoleta en Limpieza:**
   - El script `clean-db.js` intentaba limpiar una tabla inexistente/obsoleta (`user_push_tokens`) en lugar de resetear la columna `push_token` en la tabla `perfiles`.

---

## 🏗️ 2. Arquitectura y Solución Aplicada (Paso 1)

Se implementó el **Paso 1 del Plan de Refactorización**, aplicando principios **SOLID** (Single Responsibility Principle) y el patrón **Adapter**.

```mermaid
flowchart TD
    A[Eventos de la App: Pedidos, Mesas, Pagos] --> B[notificacionService.js - Adaptador Retrocompatible]
    B --> C[pushService.js - Servicio Único de Infraestructura]
    C -->|1. Deduplicación con Set| D[Array.from Set validPushTokens]
    C -->|2. Historial in-app| E[(Supabase: Tabla notificaciones)]
    D -->|3. Un solo POST HTTP| F[Expo Push API: exp.host]
    F --> G[Dispositivo Físico: 1 Solo Banner Nativo]
```

### Detalle de Modificaciones:

### A. Servicio Unificado de Infraestructura (`services/infra/pushService.js`)
* **Deduplicación con `Set`:** Se añadió filtrado estricto con `Array.from(new Set(tokens))` tanto para la lista de destinatarios en la base de datos como para los tokens enviados a Expo.
* **Registro Limpio:** `registrarNotificacionesPushAsync` desvincula el `push_token` de cualquier perfil anterior en Supabase antes de asignarlo al nuevo usuario logueado.
* **Desregistro en Logout:** `desregistrarTokenPushAsync` limpia la columna `push_token` del perfil en la BD.
* **Compatibilidad de Parámetros:** La función `enviarNotificacionPushAsync` acepta `targetUserIds`, `targetRole`, `destinatarios`, `title`, `body`, `mensaje` y `data`.

### B. Adaptador de Retrocompatibilidad (`services/notificaciones/notificacionService.js`)
* Se eliminaron las llamadas duplicadas a la API de Expo.
* El archivo fue transformado en una capa adaptadora liviana que redirige todas sus funciones (`enviarNotificacion`, `notificarAsignacionMesa`, `enviarNotificacionDirecta`) hacia `pushService.js`. Esto evita romper llamadas existentes en otros módulos del proyecto.

### C. Eliminación de Banners Duplicados (`context/NotificationContext.js`)
* Se removió la llamada a `Notifications.scheduleNotificationAsync()` dentro del listener WebSocket `INSERT` de Supabase Realtime.
* El sistema en tiempo real mantiene la actualización instantánea del contador de no leídas y la reproducción de audio/háptica, mientras que el banner del sistema operativo queda bajo la responsabilidad exclusiva del canal Push de Expo.

### D. Mantenimiento y Limpieza de Base de Datos
* **Supabase SQL:** Se ejecutó `DROP TABLE IF EXISTS user_push_tokens CASCADE;` eliminando la tabla obsoleta.
* **Reset de Tokens:** Se ejecutó `UPDATE perfiles SET push_token = NULL;` para limpiar tokens residuales del seed.
* **Script de Limpieza (`scripts/clean-db.js`):** Se corrigió la consulta para resetear `perfiles.push_token` durante los resets de base de datos.

---

## 🧪 3. Verificación de Integridad

1. **Análisis Sintáctico AST:**
   Se ejecutó `node --check` en los 4 archivos modificados sin encontrar ningún error de sintaxis:
   - `services/infra/pushService.js`
   - `services/notificaciones/notificacionService.js`
   - `context/NotificationContext.js`
   - `scripts/clean-db.js`

2. **Verificación de Base de Datos:**
   Se constató vía SQL que todos los perfiles en Supabase poseen `push_token: null` listos para ser asignados limpiamente al iniciar sesión en la aplicación.

---

## 🚀 4. Siguientes Pasos (Roadmap)

* **Paso 2:** Probar el registro y desregistro de tokens durante el ciclo de vida del usuario (Login, Logout y Cambio de Perfil).
* **Paso 3:** Verificar el envío de notificaciones push en los flujos críticos de la aplicación (Pagos, Comandas de Cocina/Bar y Asignación de Mesas).
