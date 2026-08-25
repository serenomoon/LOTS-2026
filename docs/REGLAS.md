# 📋 Reglas del Equipo - RestoApp 2026

## 📅 Reuniones y Comunicación

| Tipo | Frecuencia | Día/Horario | Herramienta |
|------|------------|-------------|-------------|
| **Daily (Reunión diaria)** | Lunes a viernes | 12:30 AM | Discord |
| **Revisión de avance** | Semanal | Viernes 15:00 | Discord |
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

---

## 🏷️ Convención para Mensajes de Commit

Para mantener el historial de cambios claro y ordenado, utilizamos la siguiente convención de mensajes de commit:

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| **feat** | Una nueva funcionalidad para el usuario | `feat(Punto1): agregar formulario de registro de empleado` |
| **fix** | Corrección de un bug | `fix(Punto2): corregir validación de precio en plato` |
| **refactor** | Cambio en el código que no corrige errores ni añade funcionalidades | `refactor(Punto4): reestructurar componente de mesa` |
| **style** | Cambios de formato, espacios, punto y coma (no afecta lógica) | `style(Punto5): formatear código del formulario cliente` |
| **docs** | Modificaciones exclusivamente en la documentación | `docs: actualizar README con nuevas responsabilidades` |

### 📌 Formato

```bash
git commit -m "tipo(ámbito): descripción breve"

# Ejemplo:
git commit -m "feat(Punto1): agregar formulario de registro de empleado"