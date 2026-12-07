# Ñam Ñam · Prototipo de alta fidelidad

Prototipo navegable de la app Ñam Ñam (IHC, Guía 5, Prototipar Parte II). Es solo la interfaz: los datos son de ejemplo y viven en memoria, así que al recargar la página todo vuelve al estado inicial.

## Cómo abrirlo

Abre `index.html` en el navegador. No necesita instalar nada. En el celular se ve a pantalla completa y el panel de pantallas se abre con la pestaña del borde derecho.

Para ir directo a una pantalla, agrega su código al final del enlace, por ejemplo `index.html#p30` o `index.html#s01`.

## Archivos

- `index.html`: estructura de la página y panel de control del prototipo.
- `styles.css`: colores, tipografía y componentes con sus estados (normal, hover, presionado, deshabilitado, cargando, error).
- `data.js`: datos de ejemplo (negocios, productos, pedidos). Las fechas se calculan a partir del día de hoy.
- `app.js`: pantallas, navegación y reglas del negocio.

## Alcance de esta versión (v3)

- Todo producto se puede pedir **por encargo**, con anticipación mínima en días. El vendedor decide si acepta.
- Opcionalmente el producto también está **listo en tienda**: tiene unidades por día que bajan con cada pedido, para recoger o con envío (demora de 30 min a 1 hora). Si se acaban, se puede encargar para otro día.
- El cliente envía una solicitud. El negocio la acepta o la rechaza; para rechazar, el motivo es obligatorio.
- Si el negocio no responde en 24 horas, la solicitud vence y se avisa al cliente.
- El cliente solo puede cancelar solicitudes pendientes. Un pedido aceptado se conversa por WhatsApp.
- Estados del pedido: Pendiente, Aceptado, Listo para recoger, Entregado, además de Rechazado, Cancelado y Vencido.
- Al aceptar, el cliente recibe por WhatsApp un resumen del pedido. El pago y el envío se coordinan por ahí; no hay chat en la app.
- Rubros fijos al registrar el negocio: Repostería, Panadería, Cafetería, Heladería, Comida rápida, Restaurante y Otro.
- Categorías de producto predefinidas, con buscador; el vendedor puede crear una nueva si no encuentra la suya.
- 12 alérgenos (gluten, lactosa, huevo, maní, frutos secos, soya, pescado, mariscos, sésamo, mostaza, apio, sulfitos), mostrados sobre la foto.
- El cliente marca sus alergias en su perfil; los alérgenos que le afectan se ven en rojo y se le avisa antes de agregar el producto.
- Las direcciones se marcan en el mapa y la calle se completa sola. El cliente puede ponerles un nombre (Casa, Trabajo u otro que escriban); las sucursales llevan nombre obligatorio. Ambos agregan una referencia.
- Los mensajes de WhatsApp llevan el resumen completo del pedido.
- El enlace compartido abre el catálogo del negocio; se puede mirar sin cuenta, pero para pedir hay que ingresar o crear una cuenta.
- El vendedor tiene horario fijo semanal, días especiales (cerrado u otro horario de apertura y cierre; también desde el calendario) y foto o logo del negocio, ubicación con referencia y mapa, y una pestaña Stock para los productos listos.

## Reglas al elegir fecha

Un día no se puede elegir si ya pasó, si no cumple la anticipación de algún producto por encargo, si el negocio está cerrado, si ya no quedan horas ese día o si no queda stock de algún producto listo. Al tocar un día bloqueado se explica el motivo.

## Ramas

- `main`: versión actual del prototipo.
- `prototipo-primera-version`: primera versión del prototipo, guardada como referencia.
