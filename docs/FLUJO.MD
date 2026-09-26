# 🍺 Flujo de uso - HalloBeer

Recorrido completo de las pantallas de la aplicación, mapeado a los 31 puntos
funcionales del Trabajo Final Integrador.

---

## Pantallas principales

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/splash.png" width="250" /><br/>
      <sub><b>0.1</b> · Splash estático</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/login.png" width="250" /><br/>
      <sub><b>0.2</b> · Splash animado</sub>
    </td>
  </tr>
</table>

> Splash screens con ícono, nombre del grupo e integrantes. Login con ingreso rápido por perfil.

---

## 1. Dueño / Supervisor agrega empleado

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/empleados.png" width="250" /><br/>
      <sub><b>1.1</b> · Pantalla empleados</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/empleados_alta_1.png" width="250" /><br/>
      <sub><b>1.2</b> · Ingreso con lector DNI</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/empleados_alta_2.png" width="250" /><br/>
      <sub><b>1.3</b> · Email y password</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/empleados_alta_3.png" width="250" /><br/>
      <sub><b>1.4</b> · Rol y foto</sub>
    </td>
  </tr>
</table>

> El dueño o supervisor ingresa los datos del empleado, puede leer el QR del DNI
> para autocompletar y toma la foto desde la cámara del dispositivo.

---

## 2. Cocinero agrega un plato

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cocinero/gestion_platos.png" width="250" /><br/>
      <sub><b>2.1</b> · Listado de platos</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cocinero/alta_platos.png" width="250" /><br/>
      <sub><b>2.2</b> · Datos + 3 fotos</sub>
    </td>
  </tr>
</table>

> El cocinero carga nombre, descripción, tiempo de elaboración, precio y tres
> fotos (tomadas o desde galería).

---

## 3. Cantinero agrega una bebida

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cantinero/gestion_bebidas.png" width="250" /><br/>
      <sub><b>3.1</b> · Listado de bebidas</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cantinero/alta_bebidas.png" width="250" /><br/>
      <sub><b>3.2</b> · Datos + 3 fotos</sub>
    </td>
  </tr>
</table>

> Mismo flujo que el cocinero pero para bebidas.

---

## 4. Dueño / Supervisor agrega una mesa

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/mesas.png" width="250" /><br/>
      <sub><b>4.1</b> · Listado de mesas</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/mesa_alta.png" width="250" /><br/>
      <sub><b>4.2</b> · Alta de mesa</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/dueno-supervisor/mesa_creada.png" width="250" /><br/>
      <sub><b>4.3</b> · QR autogenerado</sub>
    </td>
  </tr>
</table>

> Se carga número, cantidad de comensales, tipo (VIP / Estándar / Movilidad reducida),
> disponibilidad y foto. El sistema genera el QR automáticamente.

---

## 5. Cliente registrado se registra

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/registro_cliente.png" width="250" /><br/>
      <sub><b>5.1</b> · Seleccion registro</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/registro_cliente_1.png" width="250" /><br/>
      <sub><b>5.2</b> · Datos personales</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/registro_cliente_2.png" width="250" /><br/>
      <sub><b>5.3</b> · Email y password</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/registro_cliente_3.png" width="250" /><br/>
      <sub><b>5.4</b> · Foto personal</sub>
    </td>
  </tr>
</table>

> El cliente se registra con datos + foto. El registro queda en estado
> "pendiente de aprobación". Se envía correo automático informando la situación.
> Los clientes anónimos no requieren aprobación.

---

## 6. Dueño / Supervisor ve clientes pendientes

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/dueno-supervisor/aprobacion_2.png" width="250" /><br/>
      <sub><b>6.1</b> · Listado pendientes</sub>
    </td>
  </tr>
</table>

> Listado con apellidos, nombres y foto de cada cliente pendiente, con controles
> para aceptar o rechazar.

---

## 7. Dueño / Supervisor rechaza cliente

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./flujo/mail_rechazado.png" width="700" /><br/>
      <sub><b>7.1</b> · Email cliente rechazado</sub>
    </td>
  </tr>
</table>

> El cliente recibe un correo automático con logo, fuentes y colores
> personalizados. Al intentar ingresar, la app le muestra un mensaje alusivo
> y no lo deja entrar.

---

## 8. Dueño / Supervisor acepta cliente

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./flujo/mail_aprobado.png" width="700" /><br/>
      <sub><b>8.1</b> · Email cliente aprobado</sub>
    </td>
  </tr>
</table>

> El cliente aceptado recibe correo con estilo personalizado y puede ingresar
> a la aplicación.

---

## 9. Cliente anónimo ingresa al local

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cliente-anonimo/registro_foto.jpeg" width="250" /><br/>
      <sub><b>9.1</b> · Nombre + foto</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-anonimo/lista-espera.png" width="250" /><br/>
      <sub><b>9.2</b> · En lista de espera</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-anonimo/encuestas.jpeg" width="250" /><br/>
      <sub><b>9.3</b> · Resultados encuestas</sub>
    </td>
  </tr>
</table>

> El cliente anónimo se registra con nombre y foto (sin aprobación), escanea
> el QR de entrada y se suma a la lista de espera. Puede ver resultados de
> encuestas previas pero no responderlas.

---

## 10. Metre asigna mesa a cliente registrado

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/Metre/lista_espera_cliente.png" width="250" /><br/>
      <sub><b>10.1</b> · Lista de espera</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/Metre/mesa_asignacion.png" width="250" /><br/>
      <sub><b>10.2</b> · Asignar mesa</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/cliente_notificacion.png" width="250" /><br/>
      <sub><b>10.3</b> · Push al cliente</sub>
    </td>
  </tr>
</table>

> El metre ve la lista de espera actualizada en tiempo real, asigna una mesa
> y el cliente recibe una notificación push.

---

## 11. Cliente escanea QR de mesa — Menú + Consulta al mozo

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/menu_1.png" width="250" /><br/>
      <sub><b>11.1</b> · Listado productos</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/menu_3.png" width="250" /><br/>
      <sub><b>11.2</b> · Detalle con 3 fotos</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/chat.png" width="250" /><br/>
      <sub><b>11.3</b> · Chat con mozo</sub>
    </td>
  </tr>
</table>

> Al escanear el QR de la mesa se habilita el menú (con 3 imágenes por producto,
> nombre, precio, descripción y tiempo) y el chat estilo WhatsApp con los mozos.

---

## 12. Cliente realiza el pedido

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/menu_6.png" width="250" /><br/>
      <sub><b>12.1</b> · Armar pedido</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/menu_4.png" width="250" /><br/>
      <sub><b>12.2</b> · Total y tiempo</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/home_pedido.png" width="250" /><br/>
      <sub><b>12.3</b> · Esperando mozo</sub>
    </td>
  </tr>
</table>

> El cliente elige productos y cantidades, ve el importe acumulado y el tiempo
> estimado. El pedido no se deriva a los sectores hasta que el mozo lo confirme.

---

## 13. Mozo rechaza pedido — Cliente modifica

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/pedido_rechazado.jpeg" width="250" /><br/>
      <sub><b>13.1</b> · Rechazo del mozo</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pedido_rechazado.png" width="250" /><br/>
      <sub><b>13.2</b> · Push al cliente</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pedido_modificar.png" width="250" /><br/>
      <sub><b>13.3</b> · Modificar pedido</sub>
    </td>
  </tr>
</table>

> El mozo rechaza el pedido, el cliente recibe push y puede agregar, modificar
> o quitar productos antes de reenviarlo.

---

## 14. Mozo confirma pedido — Se deriva a cocina y bar

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/pedido_confirmado_desplegable.png" width="250" /><br/>
      <sub><b>14.1</b> · Confirmación</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cocinero/comidas_pendientes.png" width="250" /><br/>
      <sub><b>14.2</b> · Cocinero recibe</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cantinero/bebidas_pendientes.png" width="250" /><br/>
      <sub><b>14.3</b> · Cantinero recibe</sub>
    </td>
  </tr>
</table>

> Al confirmar el mozo, el pedido se divide y llega a cada sector con push.
> El cliente accede a los juegos y al estado del pedido.

---

## 15. Cliente juega y obtiene descuento

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/juegos_antes.png" width="250" /><br/>
      <sub><b>15.1</b> · Menú juegos</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/jugos_memoria.png" width="250" /><br/>
      <sub><b>15.2</b> · Juego memoria</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/juegos_modal_descuento.png" width="250" /><br/>
      <sub><b>15.3</b> · Juego descuento</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/juegos_despues.png" width="250" /><br/>
      <sub><b>15.4</b> · Juego por diversión</sub>
    </td>
  </tr>
</table>

> Solo se aplica el primer descuento ganado en el primer intento. Una vez
> obtenido, se pueden seguir jugando libremente sin acumular más descuentos.

---

## 16. Cocinero recibe pedido

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./flujo/cocinero/comidas_pendientes_modal.png" width="250" /><br/>
      <sub><b>16.1</b> · Cocina recibe pedido</sub>
    </td>
    <td align="center" width="50%">
      <img src="./flujo/cocinero/comidas_pendientes_en_preparacion.png" width="250" /><br/>
      <sub><b>16.2</b> · Detalle del pedido</sub>
    </td>
  </tr>
</table>

> Cada pedido muestra número de mesa, hora y minutos, e ítems a
> elaborar. Los pedidos se agrupan por mesa con separación visual.

---

## 17. Cantinero recibe pedido

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./flujo/cantinero/modal_bebida.png" width="250" /><br/>
      <sub><b>17.1</b> · Listado por mesa</sub>
    </td>
    <td align="center" width="50%">
      <img src="./flujo/cantinero/bebidas_pendientes_en_preparacion.png" width="250" /><br/>
      <sub><b>17.2</b> · Detalle del pedido</sub>
    </td>
  </tr>
</table>

> Mismo flujo que cocina, pero con las bebidas. El cliente verifica el
> cambio de estado en su pedido.

---

## 18. Sectores avisan que el pedido está listo

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/pedido_en_preparacion.png" width="250" /><br/>
      <sub><b>18.1</b> · Pedido en preparacion</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/pedido_confirmado_desplegable.png" width="250" /><br/>
      <sub><b>18.2</b> · Mozo confirmado</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/pedido_entregar.png" width="250" /><br/>
      <sub><b>18.3</b> · Mozo entrega</sub>
    </td>
  </tr>
</table>

> Cuando ambos sectores terminan, el mozo recibe push indicando que el pedido
> completo está listo para entregar.

---

## 19. Mozo entrega pedido — Cliente confirma

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pedido_entregado.png" width="250" /><br/>
      <sub><b>19.1</b> · Cliente recibe pedido</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pedido_entregado_detalle.png" width="250" /><br/>
      <sub><b>19.2</b> · Cliente acusa recibo</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pedido_cuenta.png" width="250" /><br/>
      <sub><b>19.3</b> · Encuesta, y cuenta habilitados</sub>
    </td>
  </tr>
</table>

> El cliente confirma la recepción y se le habilitan encuesta y la
> opción de pedir la cuenta.

---

## 20. Cliente responde la encuesta

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/encuesta_antes.png" width="250" /><br/>
      <sub><b>20.1</b> · Formulario encuesta</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/encuesta_despues.png" width="250" /><br/>
      <sub><b>20.2</b> · Rating estrellas</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/encuesta_despues_despues.png" width="250" /><br/>
      <sub><b>20.3</b> · Ya respondida</sub>
    </td>
    <td align="center" width="25%">
      <img src="./flujo/cliente-registrado/encuestas_cliente 1.png" width="250" /><br/>
      <sub><b>20.4</b> · Resultados</sub>
    </td>
  </tr>
</table>

> El cliente responde la encuesta **una sola vez por estadía**. Después puede
> ver los resultados en gráficos separados (barras, torta, línea).

---

## 21. Cliente pide la cuenta

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pago_1.jpeg" width="250" /><br/>
      <sub><b>21.1</b> · Escanear QR propina</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pago_2.jpeg" width="250" /><br/>
      <sub><b>21.2</b> · Detalle y total</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/cliente-registrado/pago_3.jpeg" width="250" /><br/>
      <sub><b>21.3</b> · Pago enviado</sub>
    </td>
  </tr>
</table>

> Se habilita el QR de propina (5 QR distintos: Excelente 20%, Muy Bueno 15%,
> Bueno 10%, Regular 5%, Malo 0%). La cuenta muestra pedidos, descuentos,
> propina y total.

---

## 22. Mozo confirma pago — Mesa liberada

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/cobro_1.png" width="250" /><br/>
      <sub><b>22.1</b> · Mozo espera cliente</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/cobro_2.png" width="250" /><br/>
      <sub><b>22.2</b> · Mozo confirma</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/Mozo/cobro_4.png" width="250" /><br/>
      <sub><b>22.3</b> · Mesa libre</sub>
    </td>
  </tr>
</table>

> El mozo confirma el pago, se libera la mesa y llega push al dueño y supervisor.
> El cliente puede volver a escanear el QR de lista de espera para ver resultados.

---

## Otras pantallas

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./flujo/notificaciones.png" width="250" /><br/>
      <sub> · Notificaciones</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/notificaciones_Modal.png" width="250" /><br/>
      <sub> · Notificaciones Modal</sub>
    </td>
    <td align="center" width="33%">
      <img src="./flujo/notificacion_3.png" width="250" /><br/>
      <sub> · Push notification</sub>
    </td>
  </tr>
</table>
