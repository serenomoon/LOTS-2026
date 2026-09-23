# Proposal: Refactor Empleados Module & Fix Navigation Crash

## Intent

Fix the recurring `Couldn't find a navigation context` crash on the Empleados tab (`app/(admin)/empleados`) when state changes occur (search, role filters, accordion toggles). Decouple dynamic JSX elements from custom hooks, clean up duplicate Expo Router route definitions, and apply the Container / Presentational pattern.

## Scope

### In Scope
- Clean up route layout in `app/(admin)/empleados/_layout.jsx` and `app/(admin)/empleados/index.jsx`.
- Remove route entry `lista_empleados.jsx` from `app/` file-based routing.
- Decouple `useModal` JSX element (`modalElement`) from `useListaEmpleados.js`.
- Create pure presentational components for employee items (`EmpleadoCard.jsx`), role accordions (`AcordeonRol.jsx`), and search/filters (`FiltrosEmpleados.jsx`).
- Verify stable navigation and state updates on Android.

### Out of Scope
- Modifying Supabase schema or database tables for `perfiles`.
- Altering the UI design or styling palette (preserving Tailwind / NativeWind design tokens).

## Capabilities

### New Capabilities
None

### Modified Capabilities
- `admin-employee-management`: Stabilize navigation context and state updates across employee listing and role filtering.

## Approach

1. **Routing Layer**: Consolidate route handling inside `app/(admin)/empleados/index.jsx`. Remove duplicate `lista_empleados` route entry from `_layout.jsx`.
2. **Hook Layer**: Refactor `useListaEmpleados.js` to return data and control functions only. Remove `modalElement: <ModalComponent />`.
3. **Presentational Layer**: Extract UI sub-components into `components/empleados/` (`EmpleadoCard`, `AcordeonRol`, `FiltrosEmpleados`).
4. **View Layer**: Assemble `index.jsx` cleanly using presentation components and stable modal rendering.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/(admin)/empleados/_layout.jsx` | Modified | Remove duplicate route `lista_empleados` |
| `app/(admin)/empleados/index.jsx` | Modified | Main container screen |
| `app/(admin)/empleados/lista_empleados.jsx` | Removed | Replaced by clean `index.jsx` and presentational components |
| `hooks/gestion/useListaEmpleados.js` | Modified | Remove JSX element from hook return |
| `components/empleados/` | New | Presentational UI components |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Missing modal triggers on error | Low | Ensure `showAlert` from `useModal` remains accessible via standard handlers |
| Navigation break on push to `/alta` | Low | Verify `router.push('/(admin)/empleados/alta')` remains functional |

## Rollback Plan

Revert git changes to `app/(admin)/empleados/` and `hooks/gestion/useListaEmpleados.js`.

## Dependencies

- None

## Success Criteria

- [ ] Navigating to Empleados tab logueado como dueño renders without warnings.
- [ ] Toggling role accordions, typing in search, and filtering by role updates state smoothly with zero crashes.
- [ ] Clicking "Alta Empleado" navigates to `/alta` cleanly.
