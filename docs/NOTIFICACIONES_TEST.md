# Guía de Desarrollo Android y Notificaciones

## Emulador y Dispositivo Físico Android

## Configuración previa del celular Android

Para poder ejecutar y depurar la aplicación en un celular físico, es necesario activar el **Modo Desarrollador** y la **Depuración por USB**.

### 1. Activar el Modo Desarrollador
1. Abrí la **Ajustes** (o **Configuración**) en tu celular.
2. Ir a **Acerca del teléfono** (o **Información del dispositivo**).
3. Buscá la opción **Número de compilación**.
4. Presioná **7 veces seguidas** sobre *Número de compilación* hasta que aparezca un mensaje indicando que *"Ya sos desarrollador"* (es posible que te pida tu PIN o patrón de bloqueo).

### 2. Activar la Depuración por USB
1. Volvé al menú principal de **Ajustes**.
2. Entrá en **Sistema** > **Opciones para desarrolladores** (o directamente **Opciones de desarrollador**).
3. Buscá la opción **Depuración por USB** y activala.
4. Conectá el celular a la computadora mediante un cable USB.
5. En la pantalla del celular aparecerá un cartel preguntando si confiás en la computadora (*¿Permitir depuración por USB?*). Seleccioná **Permitir** (y podés marcar *"Permitir siempre desde esta computadora"*).

---

### Iniciar la aplicación

Para ejecutar la aplicación en Android en modo desarrollo (Debug):

```bash
npx expo run:android --device
```

Este comando muestra los dispositivos Android disponibles y permite elegir dónde ejecutar la aplicación.

#### Ejecutar en modo producción (Release)

Para compilar y ejecutar la versión optimizada de producción (Release) en un dispositivo físico:

```bash
npx expo run:android --device --variant release
```

o bien en el dispositivo predeterminado/conectado:

```bash
npx expo run:android --variant release
```

> **Nota:** La variante Release genera una build optimizada sin la sobrecarga del servidor de desarrollo de Metro, lo que ayuda a probar el rendimiento real en el teléfono y evita reinicios o desconexiones propias del modo Debug.

---

### Compilación independiente de APK e instalación por ADB

Si querés generar el paquete binario (APK) para distribuirlo a uno o varios celulares y emuladores sin depender de recompilar constantemente:

#### 1. Consideración de Arquitecturas de CPU (`INSTALL_FAILED_NO_MATCHING_ABIS`)

* **Emuladores de PC**: Usan procesadores de arquitectura `x86` o `x86_64`.
* **Celulares Físicos**: Usan procesadores ARM de 32 bits (`armeabi-v7a`, como el LG K22 / LM-K200) o ARM de 64 bits (`arm64-v8a`).

> **Nota sobre errores:** Si intentás instalar una APK compilada solo para emulador en un dispositivo físico ARM, Android rechazará la instalación con el error `INSTALL_FAILED_NO_MATCHING_ABIS`. Para evitarlo, compilá siempre una **APK Universal** que incluya binarios nativos para todas las arquitecturas.

#### 2. Compilar APK Universal (para cualquier celular o emulador)

Desde la carpeta `hallobeer-app/android`:

* **Para Modo Desarrollo / Pruebas (Debug Universal):**
  ```bash
  cd android
  ./gradlew assembleDebug
  ```
  *Ubicación del APK:* `hallobeer-app/android/app/build/outputs/apk/debug/app-debug.apk`

* **Para Producción / Entrega Final (Release Universal):**
  ```bash
  cd android
  ./gradlew assembleRelease
  ```
  *Ubicación del APK:* `hallobeer-app/android/app/build/outputs/apk/release/app-release.apk`

#### 3. Compilar e Instalar directo en un Dispositivo Físico Específico por USB

Si querés compilar e instalar automáticamente en un dispositivo conectado por USB usando su identificador de `adb devices`:

```bash
export ANDROID_SERIAL=<ID_DISPOSITIVO>
./gradlew installDebug
```

#### 4. Verificar e Instalar APK Manualmente mediante ADB

1. Conectá los teléfonos por USB con la depuración activada y verificá los IDs:
   ```bash
   adb devices
   ```

2. Instalá el APK compilado en cualquier dispositivo específico:
   ```bash
   adb -s <ID_DISPOSITIVO> install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

> **Tip:** La opción `-r` reinstala la aplicación manteniendo los datos y la configuración del usuario si ya estaba instalada.

---

> **Importante:** La aplicación se ejecuta como aplicación nativa (`com.hallobeerapp`), no desde Expo Go.

---

## Servicio de Notificaciones

La función genérica para enviar notificaciones se encuentra en:
`services/notificationService.js`

### Firma de la función

```javascript
enviarNotificacion({
  destinatarios,
  titulo,
  mensaje,
  data,
});
```

### Importación

Para utilizarla desde otro módulo o servicio:

```javascript
import { enviarNotificacion } from "./notificationService";
```

### Parámetro: `destinatarios`

El parámetro `destinatarios` recibe un arreglo con los roles que deben recibir la notificación.

#### Roles disponibles
- `["admin"]`
- `["supervisor"]`
- `["cocina"]`
- `["mozo"]`
- `["bartender"]`

#### Ejemplos de uso

**Enviar a un solo rol (Administrador):**
```javascript
await enviarNotificacion({
  destinatarios: ["admin"],
  titulo: "📋 Nuevo Cliente Registrado",
  mensaje: "Juan Pérez está pendiente de aprobación.",
});
```

**Enviar a múltiples roles:**
```javascript
await enviarNotificacion({
  destinatarios: ["admin", "supervisor"],
  titulo: "📋 Nuevo Cliente",
  mensaje: "Hay un nuevo cliente pendiente de aprobación.",
});
```

**Ejemplo para el área de cocina:**
```javascript
await enviarNotificacion({
  destinatarios: ["cocina"],
  titulo: "🍔 Nuevo pedido",
  mensaje: "Hay un nuevo pedido pendiente.",
});
```

### Datos adicionales (`data`)

Se puede adjuntar información adicional mediante el parámetro `data`. Este parámetro es opcional y sirve para enviar metadatos que la aplicación puede interpretar al recibir o presionar la notificación.

```javascript
await enviarNotificacion({
  destinatarios: ["admin"],
  titulo: "📋 Nuevo Cliente",
  mensaje: "Hay un cliente pendiente de aprobación.",
  data: {
    type: "nuevo_cliente",
    dni: "12345678",
  },
});
```