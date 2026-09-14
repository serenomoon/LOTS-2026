# 💬 Módulo de Chat y Consultas en Tiempo Real (Cliente ↔ Mozos)

Documento explicativo y bitácora paso a paso de la implementación del chat de consultas para el Trabajo Final Integrador (HalloBeer 2026).

---

## 📌 1. Requerimientos Oficiales (Punto 11 del TFI)
- **Activación**: Al tener la mesa asignada por el Mêtre, se habilita la opción de "Consulta al Mozo".
- **Sala de Chat**: Sala de conversación estilo WhatsApp accesible por el cliente y **todos los mozos**.
- **Notificaciones Push**:
  - Cuando el cliente envía un mensaje ➔ Se notifica a **todos los mozos** (dispositivos mozo) con número de mesa, fecha y hora.
  - Cuando cualquier mozo responde ➔ Se notifica al **cliente** con el nombre del mozo, fecha y hora.
- **Formato**: Mensajes ordenados por fecha y hora (`HH:mm`).

---

## 🗄️ 2. Estructura en Base de Datos (`mensajes_chat`)

La tabla en Supabase está definida con los siguientes campos:

| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `UUID` | Identificador único de cada mensaje. |
| `pedido_id` / `mesa_id` | `UUID` | Identificador de la mesa o pedido asociado. |
| `remitente_id` | `UUID` | ID del usuario que envió el mensaje (Cliente o Mozo). |
| `mensaje` | `TEXT` | Texto del mensaje enviado. |
| `created_at` | `TIMESTAMP` | Marca de tiempo UTC (`HH:mm`). |

---

## 🛠️ 3. Capa 1: Servicio de Chat (`services/chatService.js`)

La capa de servicio no contiene UI ni estados de React. Es responsable de 3 funciones fundamentales:

### A. `obtenerMensajes(mesaId)`
- **Función**: Recuperar el historial de mensajes de la mesa.
- **Lógica**: Consulta a Supabase filtrando por `mesa_id` y ordenando por `created_at` ascendente (del más antiguo al más reciente).

### B. `enviarMensaje({ mesaId, remitenteId, texto, esMozo, nombreRemitente })`
- **Función**: Insertar el nuevo mensaje y notificar al destinatario.
- **Lógica**:
  1. Inserta la fila en la tabla `mensajes_chat`.
  2. Si `esMozo` es `false` (lo envió el cliente) ➔ Dispara notificación Push a todos los usuarios con rol `'mozo'`.
  3. Si `esMozo` es `true` (lo envió un mozo) ➔ Dispara notificación Push al cliente asignado a esa mesa.

### C. `suscribirMensajesMesa(mesaId, onNuevoMensaje)`
- **Función**: Escuchar mensajes en tiempo real sin recargar la pantalla.
- **Lógica**: Abre un canal de Supabase Realtime (`supabase.channel`) atento a los eventos `INSERT` en `mensajes_chat`.

---

## 📝 Bitácora de Preguntas y Explicaciones

* **P: ¿Por qué no debemos retornar `return true;` en el `catch` de las funciones de servicio?**  
  *R: Porque engaña a la aplicación: en `obtenerMensajes`, la pantalla espera un Array y al recibir `true` falla con un crash (`data.map is not a function`). En `enviarMensaje`, retornar `true` en el catch le hace creer a la UI que el mensaje se envió cuando en realidad falló. Se debe retornar `[]` o `{ ok: false, error }`.*

* **P: ¿De dónde surge el `clienteId` al responder un mozo?**  
  *R: Se debe recibir como parámetro en el objeto `enviarMensaje({ mesaId, remitenteId, mensaje, esMozo, clienteId })` para saber a qué cliente notificar.*

* **P: ¿Debería usar `showAlert` dentro del `catch` de un archivo de servicio (`chatService.js`)?**  
  *R: ¡NO! Por Separación de Responsabilidades (Clean Architecture), los servicios corresponden a la capa de datos/API y NUNCA deben manipular la interfaz gráfica. Los `showAlert` pertenecen exclusivamente a la capa de vista/UI (pantallas/componentes React). El servicio debe capturar/loguear el error y retornar `[]` o `{ ok: false, error }` para que la pantalla decida si muestra una alerta al usuario.*

* **P: Según el PDF del TFI, ¿el chat está siempre abierto o se habilita al asignar la mesa?**  
  *R: Se habilita ÚNICAMENTE cuando el Mêtre asigna la mesa al cliente. Si el cliente no tiene una mesa asignada (o pedido activo), la pantalla debe mostrar un estado bloqueado indicando "Debes tener una mesa asignada por el Mêtre para realizar consultas al mozo".*







---

## 📱 4. Capa 2: Pantalla de Chat Cliente (`app/(cliente)/cliente_chat/index.jsx`)

La pantalla maneja 4 estados principales:
1. `mensajes`: Lista de mensajes de la conversación (`[]`).
2. `nuevoMensaje`: Texto ingresado en el input (`""`).
3. `cargando`: Indicador de carga inicial (`true`).
4. `mesaId`: ID de la mesa asignada o pedido del cliente.

**Retornos condicionales implementados**:
- `if (cargando)`: Muestra un `ActivityIndicator` mientras consulta el pedido activo a Supabase.
- `if (!mesaID)`: Muestra la pantalla de bloqueo con el requerimiento del PDF ("Debes tener una mesa asignada por el Mêtre para realizar consultas al mozo").
- `return principal`: Renderiza la `FlatList` con las burbujas de mensajes (verdes para el cliente a la derecha, gris oscuro a la izquierda para los mozos) y la barra de entrada con el botón de enviar.


---

## 📊 5. Tabla de Funciones: Entradas (Input), Salidas (Output) y Propósito

| Función / Método | Parámetros que RECIBE (Input) | Lo que DEVUELVE (Output) | Propósito y Explicación |
| :--- | :--- | :--- | :--- |
| `obtenerPedidoActualCliente` | `{ userId }` | `{ success: boolean, pedido: Object \| null }` | Busca en Supabase si el cliente tiene una mesa/pedido activo. Devuelve el objeto `pedido` con su `id`. |
| `obtenerMensajes` | `mesaId` (UUID) | `Array<ObjetoMensaje>` (o `[]` si falla) | Trae los mensajes históricos de la mesa ordenados por `created_at`. |
| `suscribirMensajesMesa` | `(mesaId, callback)` | Instancia del canal de Supabase (`channel`) | Abre una conexión WebSocket en tiempo real. Cuando entra un mensaje nuevo, llama a `callback(nuevoMensaje)`. |
| `supabase.removeChannel` | `channel` | Promesa con el estado del desenganche | Cierra la conexión WebSocket cuando la pantalla se desmonta para no consumir memoria ni batería de fondo. |
| `enviarMensaje` | `{ mesaId, remitenteId, clienteId, mensaje, esMozo }` | Objeto insertado o `{ ok: false, error }` | Guarda el mensaje en Supabase y dispara las notificaciones Push al mozo o al cliente según corresponda. |

---

## 🤵 6. Capa 3: Pantalla de Chat Mozo (`app/(mozo)/consultas_chat/index.jsx`)

Según el Punto 11 del PDF TFI, **todos los mozos** deben poder atender y responder las consultas de **cualquier mesa ocupada**.

**Especificaciones de la interfaz del Mozo**:
1. **Selector de Mesas Ocupadas**: Un carrusel/lista de mesas ocupadas para que el mozo elija a cuál conversación ingresar (`mesaService.getOcupadas()`).
2. **Identificación de la Mesa y Cliente**: Encabezado que indica "Mesa #X - Cliente [Nombre]".
3. **Perspectiva del Mozo**: 
   - Los mensajes enviados por el mozo aparecen a la **derecha** (en verde).
   - Los mensajes enviados por el cliente aparecen a la **izquierda** (en gris).
4. **Disparo de Notificaciones**: Al responder, `enviarMensaje` envía una notificación Push dirigida específicamente al `clienteId` asignado a esa mesa.
5. **Re-suscripción dinámica en Realtime**: Cada vez que el mozo cambia de mesa en el carrusel, el `useEffect` cancela la suscripción anterior (`removeChannel`) y se conecta en tiempo real a la nueva mesa seleccionada.










