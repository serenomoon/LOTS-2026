# 📱 Guía de Pantallas y Funcionalidades por Rol (TFI 2026 - HalloBeer / RestoApp)

Esta documentación define exhaustivamente lo que **debe visualizarse en pantalla** inmediatamente después del inicio de sesión para cada uno de los roles del sistema, basándose en las especificaciones del **Trabajo Final Integrador 2026 (Puntos 1 al 31)**.

---

## 📌 Reglas Visuales y Excluyentes Generales (Aplica a Todos los Roles)

* **Sin Espacios Blancos/Negros Puros:** La interfaz utiliza una paleta rica, contrastes nítidos y cero fondos `rgb(0,0,0)` o `rgb(255,255,255)`.
* **Cero Alertas Nativas (`Alert.alert`):** Toda notificación o error se muestra mediante controles personalizados (Modales `useModal`, Toasts, etc.) con **vibración al detectar errores**.
* **Spinners con Logo:** Toda pantalla de carga o petición asíncrona debe mostrar un spinner personalizado con el logo de la empresa.
* **Todo en Español:** Textos, etiquetas, botones y mensajes con correcta acentuación.
* **Botonera de Ingreso Rápido:** En la pantalla de Login, botones rápidos por perfil (sin combos ni textos planos).

---

## 1. 👑 Dueño / Supervisor

### 📱 Pantalla Principal (Home / Tab Dashboard)
Al iniciar sesión, el Dueño/Supervisor accede al **Panel de Control y Administración Central**.

#### 📋 Componentes y Secciones Visibles:
1. **Listado de Clientes Pendientes de Aprobación (Puntos 5, 6, 7, 8):**
   * Tarjetas de clientes registrados recientemente con: Foto de perfil destacada, Nombre, Apellido y DNI.
   * Botones de acción inmediata: **Aprobar 🟢** (dispara correo de bienvenida al cliente) y **Rechazar 🔴** (dispara correo con motivo de rechazo).
   * Notificación Push en tiempo real cuando un nuevo cliente se registra.
2. **Gestión de Empleados (Punto 1):**
   * Acceso al formulario de **Alta de Empleado** (Cocinero, Bartender, Mozo, Mêtre).
   * Lector de código QR para DNI (autocompleta Nombre, Apellido, DNI, CUIL).
   * Captura de foto de perfil con la cámara del dispositivo.
3. **Gestión de Mesas (Punto 4):**
   * Formulario de **Alta de Mesa**: Número de mesa, cantidad de comensales, tipo (*VIP, Estándar, Movilidad Reducida*), foto de la mesa y generación automática del código QR.
   * Listado de mesas existentes con opción de cambiar estado de disponibilidad (*Vacía, Ocupada, Reservada*).
4. **Visualización de Encuestas y Gráficos (Punto 20):**
   * Gráficos analíticos (torta, barra, líneas) con los resultados de las encuestas de satisfacción.
5. **Gestión de Reservas y Pedidos Delivery (2da y 3ra Entrega - Puntos 25, 28):**
   * Confirmar o rechazar reservas agendadas y pedidos a domicilio enviando notificación push y correo electrónico automático.

---

## 2. 🎩 Mêtre

### 📱 Pantalla Principal (Home / Tab Recepción)
Al iniciar sesión, el Mêtre ve la interfaz enfocada en la **recepción de clientes y la asignación eficiente de mesas**.

#### 📋 Componentes y Secciones Visibles:
1. **Lista de Espera del Local (Puntos 9, 10):**
   * Listado en tiempo real de clientes (registrados y anónimos) que han escaneado el **QR de Ingreso al Local**.
   * Muestra la foto del cliente, nombre, tipo de cliente (Registrado / Anónimo) y tiempo transcurrido en espera.
   * Botón para **Eliminar** a un cliente de la lista de espera si se retira.
2. **Asignación de Mesas (Punto 10):**
   * Selector de mesa libre para vincular al cliente de la lista de espera.
   * Al asignar la mesa, se envía automáticamente una **Notificación Push** al cliente indicándole su número de mesa asignado.
3. **Escáner QR de Mesa (Información de la Mesa):**
   * Lector QR para verificar detalles de cualquier mesa: Número, capacidad, tipo (*VIP / Estándar / Movilidad Reducida*) y estado actual.
4. **Alta de Cliente Registrado (Punto 5):**
   * Formulario directo para registrar a un cliente desde recepción con lector QR de DNI y cámara.

---

## 3. 🤵 Mozo

### 📱 Pantalla Principal (Home / Tab Atención al Cliente)
El Mozo ve la pantalla centrada en la **atención activa de mesas, comunicación y gestión de pedidos**.

#### 📋 Componentes y Secciones Visibles:
1. **Consultas de Clientes en Tiempo Real (Punto 11):**
   * Notificación push y tarjeta flotante cuando un cliente asignado realiza una consulta.
   * Acceso a la **Sala de Chat Estilo WhatsApp**: Mensajes ordenados por fecha/hora y número de mesa. Permite al mozo responder en tiempo real.
2. **Gestión de Pedidos Recibidos (Puntos 12, 13, 14):**
   * Listado de pedidos realizados por las mesas a su cargo (pendientes de revisión por el mozo).
   * **Botonera de Acción:**
     * **Confirmar Pedido 🟢:** Deriva automáticamente las partes del pedido a los sectores correspondientes (Cocina y Bar) vía notificaciones push.
     * **Rechazar Pedido 🔴:** Devuelve el pedido al cliente permitiéndole modificar o quitar productos/cantidades.
3. **Pedidos Listos para Entregar (Punto 18):**
   * Notificación Push cuando **tanto Cocina como Bar** hayan marcado como "Listo" todos los ítems de una mesa.
   * Botón para **Entregar Pedido Completo** a la mesa.
4. **Cobro de Cuenta y Liberación de Mesa (Puntos 21, 22):**
   * Notificación cuando la mesa solicita la cuenta.
   * Detalle completo de la cuenta: Pedidos, precios unitarios, descuento aplicado por juegos y porcentaje de propina seleccionado (vía QR de propina).
   * **Botonera "Confirmar Pago":**
     * Emite la **Factura PDF** y la envía automáticamente por Email (Cliente Registrado) o Push/Descarga (Cliente Anónimo).
     * Libera la mesa en la base de datos y envía notificación push a Dueño y Supervisor.

---

## 4. 👨‍🍳 Cocinero (Cocina)

### 📱 Pantalla Principal (Home / Tab Cocina)
Diseñada para un manejo rápido en el entorno de la cocina, agrupada claramente para evitar confusiones.

#### 📋 Componentes y Secciones Visibles:
1. **Listado de Pedidos Pendientes de Cocina (Punto 16):**
   * Listado de comensales **agrupado por Número de Mesa** con espacio visual claro entre tarjetas.
   * Información por tarjeta: Número de Mesa, Hora de confirmación y Lista de Platillos (Nombre del plato y Cantidad).
   * Botón por ítem/mesa: **"En Preparación" 🟡** y **"Plato Listo" 🟢**.
2. **Alta de Nuevos Platos en la Carta (Punto 2):**
   * Formulario para registrar alimentos: Nombre, Descripción, Tiempo estimado de elaboración (mins), Precio y **3 Fotos** (tomadas con la cámara o seleccionadas de la galería).
   * Carrusel interactivo para previsualizar las 3 imágenes.

---

## 5. 🍹 Bartender / Cantinero (Bar)

### 📱 Pantalla Principal (Home / Tab Barra)
Optimizada para la preparación rápida de bebidas y coctelería.

#### 📋 Componentes y Secciones Visibles:
1. **Listado de Pedidos Pendientes de Bar (Punto 17):**
   * Listado de comensales **agrupado por Número de Mesa**.
   * Información por tarjeta: Número de Mesa, Hora de confirmación y Lista de Bebidas (Nombre de la bebida y Cantidad).
   * Botón por ítem/mesa: **"En Preparación" 🟡** y **"Bebida Lista" 🟢**.
2. **Alta de Nuevas Bebidas en la Carta (Punto 3):**
   * Formulario para registrar bebidas: Nombre, Descripción, Tiempo estimado de elaboración (mins), Precio y **3 Fotos** (cámara o galería).
   * Carrusel de imágenes de alta resolución.

---

## 6. 👤 Cliente (Registrado y Anónimo)

### 📱 Pantalla Principal (Home Dinámica según el Estado de la Estadía)
El cliente experimenta un **flujo de pantalla adaptativo** que cambia dinámicamente según su progreso en el restaurante.

```
[1. Sin Mesa] ➔ [2. Mesa Asignada] ➔ [3. Pedido Confirmado] ➔ [4. Pedido Entregado] ➔ [5. Cuenta y Salida]
```

#### 📋 Estados y Pantallas Visibles:

1. **Estado 1: Ingreso y Espera (Puntos 9, 20):**
   * Botón destacado para **Escanear QR de Ingreso al Local**.
   * Una vez escaneado: Cartel de "Estás en Lista de Espera" y acceso habilitado para ver los **Resultados de las Encuestas** (gráficos de torta, barra y líneas).
2. **Estado 2: Mesa Asignada (Puntos 10, 11, 12):**
   * Escáner del **QR de la Mesa Asignada**.
   * **Acceso a Consulta al Mozo (Chat):** Botón flotante para chatear en vivo con los mozos.
   * **Menú / Carta Digital (Punto 11):** Listado de productos (Platos y Bebidas) con precios, descripción, tiempo de elaboración e **imágenes en carrusel (3 fotos por producto)**.
   * **Carrito de Compras (Punto 12):** Muestra de forma constante el **Importe Total Acumulado** y el **Tiempo Estimado Total**. Botón "Realizar Pedido".
3. **Estado 3: Pedido en Preparación (Puntos 14, 15):**
   * **Pantalla de Estado del Pedido:** Indicador visual de avance (*Pendiente Mozo ➔ En Cocina/Bar ➔ Listo*).
   * **Sección de Juegos de Descuento (Puntos 14, 15):** Acceso a 3 juegos interactivos.
     * *Cliente Registrado:* Si gana en el 1er intento, obtiene **10%, 15% o 20% de descuento** directo en su cuenta final.
     * *Cliente Anónimo:* Puede jugar libremente pero sin aplicar descuentos acumulativos a la cuenta.
4. **Estado 4: Pedido Entregado (Puntos 19, 20):**
   * Botón para **Confirmar Recepción del Pedido**.
   * Acceso a la **Encuesta de Satisfacción** (formulario variado con sliders, radios, campos de texto).
5. **Estado 5: Pago de Cuenta (Puntos 21, 22):**
   * Botón **"Pedir la Cuenta"**.
   * **Escáner de QR de Propinas (5 niveles):** Excelente (20%), Muy Bueno (15%), Bueno (10%), Regular (5%), Malo (0%).
   * Desglose completo de la cuenta: Consumos + Descuento por Juegos + Propina = Total Final.
   * Tras la aprobación del Mozo: Recepción de Factura PDF por email/notificación push.

---

## 7. 🗂️ Arquitectura de Pestañas (Tabs) y Menús Desplegables por Rol

Para ofrecer una navegación limpia e intuitiva (evitando sobrecargas en la pantalla), diseñamos una **Botonera Inferior (Tab Navigation Bar)** adaptativa por cada rol de usuario:

### 👑 1. Dueño / Supervisor
| Tab (Pestaña) | Ícono Sugerido | Opciones y Vistas Desplegadas |
| :--- | :---: | :--- |
| **Aprobaciones** | `user-check` | • Listado de Clientes Pendientes (Foto, Nombre, DNI).<br>• Botones rápidos: *Aprobar* (envía mail) / *Rechazar* (envía mail con motivo). |
| **Empleados** | `users` | • Lista del personal activo (Cocineros, Bartenders, Mozos, Mêtres).<br>• Botón **"+ Nuevo Empleado"** (Escáner QR DNI + Foto Cámara). |
| **Mesas** | `grid` | • Mapa/Listado visual de Mesas y Disponibilidad (*Vacía / Ocupada / Reservada*).<br>• Botón **"+ Nueva Mesa"** (Capacidad, Tipo, Foto, Generación QR). |
| **Estadísticas** | `bar-chart-2` | • Resultados de Encuestas (Gráficos Torta, Barra, Lineal).<br>• Histórico de reservas y entregas. |
| **Perfil** | `user` | • Datos del Usuario y Rol.<br>• Botón **Cerrar Sesión** (limpieza completa de credenciales y tokens). |

---

### 🎩 2. Mêtre
| Tab (Pestaña) | Ícono Sugerido | Opciones y Vistas Desplegadas |
| :--- | :---: | :--- |
| **Lista de Espera** | `clock` | • Listado en tiempo real de clientes que escanearon QR de entrada.<br>• Botón **"Asignar Mesa"** (dispara Notificación Push al cliente).<br>• Botón **"Quitar de la lista"**. |
| **Mesas** | `square` | • Estado actual de todas las mesas.<br>• Lector **QR de Mesa** para consulta rápida de capacidad y tipo. |
| **Alta Cliente** | `user-plus` | • Formulario de registro express para clientes que llegan al local sin cuenta. |
| **Perfil** | `user` | • Datos personales y botón **Cerrar Sesión**. |

---

### 🤵 3. Mozo
| Tab (Pestaña) | Ícono Sugerido | Opciones y Vistas Desplegadas |
| :--- | :---: | :--- |
| **Pedidos** | `clipboard` | • **Nuevos Pedidos:** Confirmar (deriva a Cocina/Bar) o Rechazar (para corregir).<br>• **Pedidos Listos:** Notificación push cuando Cocina + Bar terminan ➔ Botón **"Entregar a Mesa"**. |
| **Consultas Chat** | `message-square` | • Notificaciones de dudas de clientes por número de mesa.<br>• **Sala de Chat estilo WhatsApp:** Respuesta en vivo. |
| **Cobros / Cuenta** | `dollar-sign` | • Solicitudes de cuenta recibidas.<br>• Verificación de Propina ingresada vía QR.<br>• Botón **"Confirmar Pago"** (emite Factura PDF y libera la mesa). |
| **Perfil** | `user` | • Datos del Mozo y botón **Cerrar Sesión**. |

---

### 👨‍🍳 4. Cocinero (Cocina)
| Tab (Pestaña) | Ícono Sugerido | Opciones y Vistas Desplegadas |
| :--- | :---: | :--- |
| **Comidas Pendientes**| `utensils` | • Pedidos agrupados por **Número de Mesa**.<br>• Detalle de ítems de cocina y cantidad.<br>• Selector de estado: *En Espera ➔ En Preparación 🟡 ➔ Listo 🟢*. |
| **Gestionar Platos** | `plus-circle` | • Catálogo de platos de la carta.<br>• Formulario **"Alta de Plato"** (Nombre, Descripción, Precio, Minutos, **3 Fotos**). |
| **Perfil** | `user` | • Datos del Cocinero y botón **Cerrar Sesión**. |

---

### 🍹 5. Bartender / Cantinero (Bar)
| Tab (Pestaña) | Ícono Sugerido | Opciones y Vistas Desplegadas |
| :--- | :---: | :--- |
| **Bebidas Pendientes**| `glass-water` | • Pedidos agrupados por **Número de Mesa**.<br>• Detalle de bebidas y cantidad.<br>• Selector de estado: *En Espera ➔ En Preparación 🟡 ➔ Listo 🟢*. |
| **Gestionar Bebidas** | `plus-circle` | • Catálogo de bebidas de la carta.<br>• Formulario **"Alta de Bebida"** (Nombre, Descripción, Precio, Minutos, **3 Fotos**). |
| **Perfil** | `user` | • Datos del Bartender y botón **Cerrar Sesión**. |

---

### 👤 6. Cliente (Registrado y Anónimo)
| Tab (Pestaña) | Ícono Sugerido | Opciones y Vistas Desplegadas |
| :--- | :---: | :--- |
| **Mi Estadía (Home)** | `home` | • **Estado 1:** Escanear QR Entrada / Ver estado en lista de espera.<br>• **Estado 2:** Escanear QR Mesa / Ver Carta Digital (3 fotos por producto) / Carrito con Total y Tiempo estimado.<br>• **Estado 3:** Ver progreso del Pedido en tiempo real.<br>• **Estado 4:** Confirmar Recepción.<br>• **Estado 5:** Pedir la Cuenta + Escanear QR Propina + Factura PDF. |
| **Juegos** | `gamepad-2` | • Acceso a los 3 Juegos interactivos.<br>• Aplicación automática del **10%, 15% o 20% de descuento** en la primera victoria (*sólo Cliente Registrado*). |
| **Consultar Mozo** | `help-circle` | • Chat en vivo con los mozos para consultas de la mesa. |
| **Encuestas** | `pie-chart` | • Formulario de encuesta de satisfacción (Sliders, Radio buttons, etc.).<br>• Acceso a los gráficos de resultados generales. |
| **Perfil** | `user` | • Datos de la cuenta (o 'Anónimo').<br>• Botón **Cerrar Sesión**. |

---

## 8. 🔄 Análisis de Tabs Idénticas y Similares entre Roles (Reutilización de Código)

Para mantener una arquitectura limpia y evitar duplicar código (PRINCIPIO DRY), varias pestañas comparten la misma pantalla o componentes base ajustados por permisos/propiedades:

### 1. 👤 Tab de Perfil y Cierre de Sesión (`/perfil`)
* **Roles que la usan:** **TODOS** (*Dueño, Supervisor, Mêtre, Mozo, Cocinero, Bartender, Cliente*).
* **Similitud:** **100% Idéntica**.
* **Detalle:** Muestra la foto del usuario activo, nombre, correo, rol actual y el botón obligatorio de **Cierre de Sesión** que limpia credenciales y tokens.

---

### 2. 🪑 Tab de Mapa / Listado de Mesas (`/(compartido)/mesas` o `/mesas`)
* **Roles que la usan:** **Dueño, Supervisor y Mêtre**.
* **Similitud:** **Muy Alta (90% Idéntica)**.
* **Detalle:** Grid visual de mesas con estados (*Vacía, Ocupada, Reservada*) y lector QR de mesa. 
  * *Diferencia:* Dueño y Supervisor tienen habilitado el botón **"+ Nueva Mesa"**, mientras que el Mêtre la usa principalmente para consulta y asignación.

---

### 3. 🍳 vs 🍹 Alta y Gestión de Productos (`/platos/alta` vs `/bebidas/alta`)
* **Roles que la usan:** **Cocinero y Bartender**.
* **Similitud:** **Muy Alta (85% Idéntica)**.
* **Detalle:** Mismo formulario (Nombre, Descripción, Precio, Tiempo de Elaboración en mins y **3 Fotos** obligatorias). 
  * *Diferencia:* Cocinero registra `tipo = 'comida'` y Bartender registra `tipo = 'bebida'`.

---

### 4. 📋 Listados de Pedidos Pendientes (`/(cocina)` vs `/(bartender)` vs `/(mozo)`)
* **Roles que la usan:** **Cocinero, Bartender y Mozo**.
* **Similitud:** **Alta (Estructura de Tarjetas por Mesa)**.
* **Detalle:** Todas muestran pedidos agrupados por N° de mesa con fecha/hora.
  * *Cocina:* Filtra solo ítems de comidas.
  * *Bar:* Filtra solo ítems de bebidas.
  * *Mozo:* Muestra el pedido consolidado (comidas + bebidas) y sus estados (*En Preparación / Listo*).

---

### 5. 💬 Sala de Chat y Consultas (`/consultas`)
* **Roles que la usan:** **Mozo y Cliente**.
* **Similitud:** **Mismo Componente Realtime**.
* **Detalle:** Chat bidireccional estilo WhatsApp. El cliente escribe desde su mesa y todos los mozos ven los mensajes agrupados por mesa para responder.

---

### 6. 📊 Visualización de Encuestas y Gráficos (`/encuestas`)
* **Roles que la usan:** **Dueño, Supervisor y Cliente**.
* **Similitud:** **Mismos Gráficos Analíticos**.
* **Detalle:** Gráficos de torta, barra y líneas alimentados de la misma tabla de Supabase. El cliente accede desde la lista de espera/QR entrada; el Dueño/Supervisor desde su panel de control.


