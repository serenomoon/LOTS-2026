# 📦 Guía de Arquitectura: Barrel Exports y Alias de Rutas (`@/`)

Esta guía explica las mejoras arquitectónicas aplicadas al proyecto **HalloBeer 2026** para simplificar, limpiar y estandarizar la forma en que el equipo realiza las importaciones de componentes, servicios, hooks y utilidades.

---

## 🎯 ¿Qué cambió?

1. **Path Alias `@/` habilitado**: Se configuró `jsconfig.json` en la raíz de `hallobeer-app/`. La arroba (`@/`) representa la carpeta raíz `hallobeer-app/`.
2. **Archivos Barrel (`index.js`)**: Se centralizaron las exportaciones en las carpetas principales (`components/index.js`, `services/index.js`, `hooks/index.js`, `utils/index.js`).

---

## 🚫 Antes vs ✅ Ahora

### 1. Componentes (`@/components`)

* **Antes (Rutas relativas desordenadas en 4 o 5 líneas)**:
  ```javascript
  import { CustomButton } from '../../../components/CustomButton';
  import { CustomInput } from '../../../components/CustomInput';
  import { useModal } from '../../../components/modal';
  import { TextApp } from '../../../components/text';
  ```

* **Ahora (Limpio y en 1 sola línea con Alias `@/components`)**:
  ```javascript
  import { CustomButton, CustomInput, useModal, TextApp } from '@/components';
  ```

---

### 2. Servicios (`@/services`)

* **Antes**:
  ```javascript
  import { registerForPushNotificationsAsync } from '../../services/pushService';
  import { subscribeToRealtimeNotifications } from '../../services/realtimeService';
  import { mesaService } from '../../services/mesaService';
  ```

* **Ahora**:
  ```javascript
  import { 
    registerForPushNotificationsAsync, 
    subscribeToRealtimeNotifications, 
    mesaService 
  } from '@/services';
  ```

---

### 3. Hooks (`@/hooks`) y Utilidades (`@/utils`)

* **Ahora**:
  ```javascript
  import { useAuth, useForm } from '@/hooks';
  import { parsearDNI } from '@/utils';
  ```

---

## 📜 Reglas de Importación para el Equipo

1. **Usar siempre `@/`**: No escribir rutas relativas con `../..`.
2. **Exportar nuevos módulos en los `index.js`**:
   - Cuando crees un nuevo servicio (ej: `services/chatService.js`), agregá `export * from './chatService';` dentro de `services/index.js`.
   - Cuando crees un nuevo componente (ej: `components/CardMesa.jsx`), agregá `export * from './CardMesa';` dentro de `components/index.js`.
3. **Mantener el orden de imports**:
   - 1º Librerías externas (React, React Native, Expo).
   - 2º Componentes (`@/components`).
   - 3º Hooks (`@/hooks`).
   - 4º Servicios (`@/services`).
   - 5º Utilidades/Constantes (`@/utils`, `@/constants`).
