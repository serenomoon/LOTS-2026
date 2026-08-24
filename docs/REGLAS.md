# 📋 Reglas del Equipo - RestoApp 2026

## 📅 Reuniones y Comunicación

| Tipo | Frecuencia | Día/Horario | Herramienta |
|------|------------|-------------|-------------|
| **Daily (Reunión diaria)** | Lunes a viernes | 10:00 AM | Discord/Meet |
| **Revisión de avance** | Semanal | Viernes 18:00 | Discord/Meet |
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