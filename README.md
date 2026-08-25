# 📱 RestoApp - Trabajo Final Integrador 2026

## 📋 Índice
1. [Información del Proyecto](#información-del-proyecto)
2. [Responsabilidades del Equipo](#responsabilidades-del-equipo)
3. [Fases y Dependencias](#fases-y-dependencias)
4. [Entregas y Fechas](#entregas-y-fechas)
5. [Política de Commits](#política-de-commits)
6. [Índice de Imágenes](#índice-de-imágenes)
7. [Enlaces Útiles](#enlaces-útiles)
8. [Cambios y Actualizaciones](#cambios-y-actualizaciones)

---

## Información del Proyecto

| Campo | Valor |
|-------|-------|
| **Nombre del Grupo** | LOTS |
| **Año** | 2026 |
| **Tecnologías** | React Native + Supabase |
| **Repositorio** | https://github.com/serenomoon/LOTS-2026 |
| **Fecha de Entrega** | 17/10/2026 (Primera entrega - Puntos 1 al 14) |

---

## Estados de Tareas

| Icono | Significado |
|-------|-------------|
| ⬜ | Sin empezar |
| 🟡 | En progreso |
| 🟢 | Completado |
| 🔴 | Bloqueado (depende de otra tarea) |
| 🟠 | En revisión |

---

## Responsabilidades del Equipo

### 🧠 Líder - Saulo Fernández I.

| Campo | Valor |
|-------|-------|
| **Módulos** | Puntos 1, 4, 9, 10 |
| **Fecha Inicio** | DD/MM/2026 |
| **Fecha Fin** | DD/MM/2026 |
| **Branch** | `feature/lider` |

**Responsabilidades:**
- Gestión del repositorio y README.
- Configuración inicial del proyecto.
- Coordinación del equipo y seguimiento de entregas.
- Revisión de Pull Requests.
- Diseño del modelo de datos (junto al backend).
- Implementación de lógica de negocio compleja (Puntos 1, 4, 9, 10).
- Implementación de autenticación y gestión de sesiones.

---

### 🗄️ Backend - Axel Castellano G.

| Campo | Valor |
|-------|-------|
| **Módulos** | Puntos 1, 2, 3, 4, 5, 6, 7, 8, 14 |
| **Fecha Inicio** | DD/MM/2026 |
| **Fecha Fin** | DD/MM/2026 |
| **Branch** | `feature/backend` |

**Responsabilidades:**
- Diseño e implementación del modelo de datos en Supabase.
- Configuración de autenticación (email/contraseña).
- Configuración de notificaciones push.
- Configuración de envío automático de correos electrónicos.
- Implementación de funciones CRUD.
- Validaciones en el backend.
- Implementación de puntos asignados.

---

### 🎨 UI/UX + Frontend - Nicolas Rumie V.

| Campo | Valor |
|-------|-------|
| **Módulos** | Puntos 2, 3, 5, 6, 11 |
| **Fecha Inicio** | DD/MM/2026 |
| **Fecha Fin** | DD/MM/2026 |
| **Branch** | `feature/ui-ux` |

**Responsabilidades:**
- Diseño en Figma de todas las pantallas.
- Implementación de pantallas siguiendo el Figma.
- Aseguramiento de requisitos visuales (contrastes, tamaños, centrado, sin espacios vacíos).
- Implementación de spinners con logo en todas las esperas.
- Implementación de listados con fotos.
- **Escaneo de códigos QR (Punto 11).**
- **Visualización de menú al escanear QR (Punto 11).**

---

### 📱 Frontend + UI/UX - Franco M. Espósito

| Campo | Valor |
|-------|-------|
| **Módulos** | Puntos 12, 13, 2, 3 |
| **Fecha Inicio** | DD/MM/2026 |
| **Fecha Fin** | DD/MM/2026 |
| **Branch** | `feature/frontend` |

**Responsabilidades:**
- Implementación de navegación (React Navigation).
- Consumo de APIs de Supabase.
- Lógica de autenticación y gestión de sesiones.
- Gestión del carrito de compras (Puntos 12, 13).
- Implementación de la sala de chat cliente-mozo.
- **Colaboración en formularios de plato y bebida (Puntos 2, 3) junto a Nicolas.**
- **Implementación de componentes reutilizables (botones, inputs, cards, modales).**

---



## Fases y Dependencias

### FASE 0: Fundación (Semana 1 - TODOS)

| Estado | Orden | Tarea | Tipo | Depende de | Responsable |
|--------|-------|-------|------|------------|-------------|
| ⬜ | 0.1 | Clonar repo y configurar entorno React Native | Frontend + UI/UX | - | Franco + Nicolas |
| ⬜ | 0.2 | Diseño de modelo de datos (Supabase) | Backend + Liderazgo | - | Saulo + Axel |
| ⬜ | 0.3 | Diseño en Figma (todas las pantallas) | UI/UX + Frontend | - | Nicolas + Franco |
| ⬜ | 0.4 | Configurar proyecto Supabase (tablas, autenticación) | Backend | 0.2 | Axel |
| ⬜ | 0.5 | Crear componentes base (botones, inputs, cards, modales) | Frontend + UI/UX | 0.1, 0.3 | Franco + Nicolas |

### FASE 1: ABM (Semana 2-3)

| Estado | Orden | Tarea | Tipo | Depende de | Responsable |
|--------|-------|-------|------|------------|-------------|
| ⬜ | 1.1 | **Punto 1:** Agregar empleado | Liderazgo + Backend | 0.2, 0.3, 0.4 | Saulo + Axel |
| ⬜ | 1.2 | **Punto 2:** Agregar plato (UI + lógica) | UI/UX + Frontend | 0.2, 0.3, 0.4, 0.5 | Nicolas + Franco |
| ⬜ | 1.3 | **Punto 3:** Agregar bebida (UI + lógica) | UI/UX + Frontend | 0.2, 0.3, 0.4, 0.5 | Nicolas + Franco |
| ⬜ | 1.4 | **Punto 4:** Agregar mesa | Liderazgo + Backend | 0.2, 0.3, 0.4 | Saulo + Axel |
| ⬜ | 1.5 | **Punto 5:** Registro de cliente (UI + lógica) | UI/UX + Frontend | 0.2, 0.3, 0.4, 0.5 | Nicolas + Franco |
| ⬜ | 1.6 | **Punto 6:** Listado de clientes pendientes | UI/UX + Backend | 1.5 | Nicolas + Axel |

### FASE 2: Flujo de Cliente (Semana 3-4)

| Estado | Orden | Tarea | Tipo | Depende de | Responsable |
|--------|-------|-------|------|------------|-------------|
| ⬜ | 2.1 | **Punto 7:** Rechazar cliente (correo automático) | Backend | 1.5, 1.6 | Axel |
| ⬜ | 2.2 | **Punto 8:** Aceptar cliente (correo automático) | Backend | 1.5, 1.6 | Axel |
| ⬜ | 2.3 | **Punto 9:** Ingreso anónimo + lista de espera | Liderazgo + Backend | 0.4, 1.4 | Saulo + Axel |
| ⬜ | 2.4 | **Punto 10:** Metre asigna mesa a cliente | Liderazgo + Backend | 2.3, 1.4, 1.5 | Saulo + Axel |
| ⬜ | 2.5 | **Punto 11:** Cliente escanea QR y ve menú | UI/UX | 1.2, 1.3, 1.4, 2.4 | Nicolas |

### FASE 3: Pedidos (Semana 4-5)

| Estado | Orden | Tarea | Tipo | Depende de | Responsable |
|--------|-------|-------|------|------------|-------------|
| ⬜ | 3.1 | **Punto 12:** Cliente realiza pedido | Frontend | 2.5 | Franco |
| ⬜ | 3.2 | **Punto 13:** Mozo rechaza pedido y cliente modifica | Frontend | 3.1 | Franco |
| ⬜ | 3.3 | **Punto 14:** Mozo confirma pedido y deriva a cocina/bar | Backend | 3.1, 1.2, 1.3 | Axel |

---

## Distribución de Puntos (1 al 14)

| Estado | Punto | Descripción | Responsable Principal | Colabora |
|--------|-------|-------------|----------------------|----------|
| ⬜ | **1** | Agregar empleado | Saulo | Axel |
| ⬜ | **2** | Agregar plato | Nicolas | Franco + Axel |
| ⬜ | **3** | Agregar bebida | Nicolas | Franco + Axel |
| ⬜ | **4** | Agregar mesa | Saulo | Axel |
| ⬜ | **5** | Registro cliente | Nicolas | Franco + Axel |
| ⬜ | **6** | Listado clientes pendientes | Nicolas | Axel |
| ⬜ | **7** | Rechazar cliente | Axel | - |
| ⬜ | **8** | Aceptar cliente | Axel | - |
| ⬜ | **9** | Ingreso anónimo y lista espera | Saulo | Axel |
| ⬜ | **10** | Asignar mesa | Saulo | Axel |
| ⬜ | **11** | Ver menú al escanear QR | Nicolas | - |
| ⬜ | **12** | Realizar pedido | Franco | - |
| ⬜ | **13** | Modificar pedido | Franco | - |
| ⬜ | **14** | Derivar pedido a cocina/bar | Axel | - |

---

## Entregas y Fechas

| Fase | Semana | Entregable | Fecha Límite |
|------|--------|------------|--------------|
| Fase 0 | Semana 1 | Modelo de datos + Figma + Supabase + Componentes base | - |
| Fase 1 | Semana 2-3 | Puntos 1, 2, 3, 4, 5, 6 listos | - |
| Fase 2 | Semana 3-4 | Puntos 7, 8, 9, 10, 11 listos | - |
| Fase 3 | Semana 4-5 | Puntos 12, 13, 14 listos | - |
| **Entrega Final** | - | **Todos los puntos 1 al 14 listos** | **17/10/2026** |

---

## 🔗 Enlaces Útiles

| Herramienta | Enlace |
|-------------|--------|
| **Figma** | [https://www.figma.com/design/tu-enlace](https://www.figma.com/design/tu-enlace) |
| **Discord** | [https://discord.gg/Q4D9fJeNb8](https://discord.gg/Q4D9fJeNb8) |
<!-- | **Supabase** | [https://app.supabase.com/project/tu-proyecto](https://app.supabase.com/project/tu-proyecto) | -->
| **GitHub Projects** | [https://github.com/users/serenomoon/projects/2/views/1](https://github.com/users/serenomoon/projects/2/views/1) |
<!-- | **Drive (Documentos)** | [https://drive.google.com/drive/folders/tu-folder](https://drive.google.com/drive/folders/tu-folder) | -->