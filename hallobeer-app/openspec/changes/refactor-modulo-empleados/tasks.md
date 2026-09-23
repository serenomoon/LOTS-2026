# Tasks: Refactor Empleados Module & Fix Navigation Crash

## Work Units

- [x] Task 1: Clean up Expo Router layout & file hierarchy
  - Update `app/(admin)/empleados/_layout.jsx` to declare only `index` and `alta`.
  - Remove duplicate route file `app/(admin)/empleados/lista_empleados.jsx`.

- [x] Task 2: Refactor `useListaEmpleados` hook
  - Remove `modalElement` JSX instantiation from `hooks/gestion/useListaEmpleados.js`.
  - Ensure hook returns pure state and callback functions.

- [x] Task 3: Extract presentational UI components
  - Create `components/empleados/EmpleadoCard.jsx` for individual employee rendering.
  - Create `components/empleados/AcordeonRol.jsx` for role accordions.
  - Create `components/empleados/FiltrosEmpleados.jsx` for search & role chips.
  - Export them cleanly from `components/index.js` and `components/empleados/index.js`.

- [x] Task 4: Re-assemble `app/(admin)/empleados/index.jsx`
  - Integrate `useListaEmpleados` and presentational components in `index.jsx`.
  - Handle modal alerts cleanly without JSX in hooks.

- [x] Task 5: Empirical verification
  - Test interaction on Android device: accordion toggles, search input, role filters.
  - Confirm zero navigation context crashes or Metro warnings.
