# 📋 Reglas del Equipo - RestoApp 2026

## 📅 Reuniones y Comunicación

| Tipo | Frecuencia | Día/Horario | Herramienta |
|------|------------|-------------|-------------|
| **Daily (Reunión diaria)** | Lunes a viernes | 12:30 AM | Discord |
| **Revisión de avance** | Semanal | Viernes 17:00 | Discord |
| **Emergencias/Consultas** | Cuando sea necesario | - | WhatsApp del grupo |

### Qué decir en la Daily (máximo 5 minutos por persona)

1. **¿Qué hice ayer?** (1-2 cosas concretas)
2. **¿Qué voy a hacer hoy?** (1-2 cosas concretas)
3. **¿Tengo algún bloqueo?** (algo que impida avanzar)

### Reglas de Comunicación

- Responder mensajes de WhatsApp en **menos de 4 horas** (en horario hábil).
- Si hay un bloqueo, **avisar al líder** inmediatamente.
- Las decisiones importantes se toman en las reuniones (no por chat).

---

## Trabajo en Equipo - Primeras Semanas

Para que **todos arranquen desde el día 1**:

| Tarea | Quiénes | Qué hacen |
|-------|---------|-----------|
| **Figma** | Nicolas + Franco | Diseñan juntos todas las pantallas en Figma. |
| **Configuración React Native** | Franco + Nicolas | Franco crea el proyecto base y estructura de carpetas. Nicolas ayuda con assets, fuentes y diseño inicial. |
| **Componentes base** | Franco + Nicolas | Crean juntos los componentes reutilizables (botones, inputs, cards, modales) que después usará todo el equipo. |
| **Modelo de Datos** | Saulo + Axel | Diseñan juntos el modelo de datos en Supabase. |
| **Formularios (Puntos 2, 3)** | Nicolas + Franco | Nicolas diseña la UI, Franco implementa la lógica de navegación y conexión con el backend. |

---

## Política de Commits

Para que los profesores vean que **todos** contribuyen activamente:

### Reglas

1. **Cada integrante** debe tener commits con su nombre en el historial.
2. **Todos** deben tener al menos 3-4 commits por semana.
3. **Nunca** pushear código de otro sin que ese otro aparezca como autor.

### Cuando trabajan en pareja

| Situación | Cómo hacer commits |
|-----------|-------------------|
| **Cada uno en su PC** | Cada uno commitea su parte con su nombre. |
| **Misma PC (pantalla compartida)** | Usar **co-autores** en el commit: `Co-authored-by: Nombre <email@email.com>` |

### Ejemplo de commits (Punto 2 - Plato)

```bash
# Nicolas commitea la UI del formulario
git add screens/PlatoScreen.js
git commit -m "feat(Punto2): agregar UI de formulario plato"

# Franco commitea la lógica de navegación
git add navigation/AppNavigator.js
git commit -m "feat(Punto2): agregar navegación a formulario plato"

# Axel commitea la conexión a Supabase
git add services/supabase.js
git commit -m "feat(Punto2): agregar guardado de plato en Supabase"

# Pushean juntos
git push origin feature/punto2

```
## 📅 Actualizar Projects y README constantemente

### 📋 Issues (Projects)

| Situación | Qué hacer |
|-----------|-----------|
| **Empecé una tarea** | Mover el issue a la columna **"En Progreso"** y actualizar el estado a 🟡. |
| **Terminé una tarea** | Mover el issue a la columna **"En Revisión"** o **"Hecho"** y actualizar el estado a 🟢. |
| **Trabajé en una tarea pero no la terminé** | Agregar un **comentario en el issue** con un resumen de lo que se hizo en el día. |
| **La tarea depende de otra** | Si está bloqueada, mover a **"Bloqueado"** y estado 🔴, indicando de qué depende. |

---

### 📄 README.md

| Qué actualizar | Cuándo |
|----------------|--------|
| **Estados de los puntos** | Solo cuando un punto esté **completamente terminado** (no tareas individuales). El README es estratégico, no táctico. |
| **Cambios en responsables** | Si alguien cambia de rol o tarea. |
| **Fechas** | Si se modifican las fechas de entrega. |
| **Índice de imágenes** | Cada vez que se agregue una nueva captura de pantalla. |

---

### ⚠️ Regla clave

> **Projects se actualiza todos los días que haya una modificación.**
> **README se actualiza solo antes de cada entrega o cuando hay cambios estratégicos.**

---

### 📌 Resumen

| Herramienta | Frecuencia de actualización | Qué se actualiza |
|-------------|----------------------------|------------------|
| **Projects** | Todos los días | Estado de issues, comentarios de avance |
| **README.md** | Antes de cada entrega o cambios estratégicos | Estados de puntos completos, fechas, imágenes |