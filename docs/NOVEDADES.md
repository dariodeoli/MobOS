# Novedades para el dueño

Registro acumulativo de lo que sale a producción, contado en lenguaje de negocio
(sin jerga técnica). Cada release agrega su sección `## vX — fecha` y los cambios
se agrupan por módulo: **Pedidos · Ventas · Clientes · Inventario · Impresión ·
Finanzas · Portal · Otros**.

**Cómo se mantiene:** el integrador agrega la sección de la versión publicada en
cada integración, y todo handover/cierre de issue incluye un bloque
`Novedades para el dueño` (2-5 bullets) con el resumen de lo entregado.

---

## v1.0.260 — 2026-12-23

- **Pedidos:** en el detalle del pedido, las tarjetas del costado (Notas, Cliente, Entrega, Datos de facturación) recuperan el aire en los bordes: el contenido ya no queda pegado al borde y las tarjetas se separan mejor entre sí.

## v1.0.259 — 2026-12-22

- **Otros (identidad premium):** las **fechas** dejan de usar el selector gris del sistema operativo. En toda la app se eligen con un calendario propio y se escriben y se leen siempre como DD/MM/AAAA, con accesos «Hoy» y «Borrar»; también se pueden tipear directo.
- **Finanzas (Caja):** «Cerrar caja» muestra el saldo esperado en grande, con las acciones al lado. Las **entradas por medio de pago** pasan a tarjetas ordenadas en grilla: cada una se marca en verde cuando coincide y una barra muestra cuántas van verificadas.
- **Ventas:** en el punto de venta, la mezcla de estado de cada modelo (nuevo, seminuevo, reacondicionado) se ve en pastillas de una sola línea, y la ventana para **elegir la variante** destaca mejor el precio de cada opción.

## v1.0.258 — 2026-12-20

- **Otros (identidad premium):** arranca el rediseño visual de MobOS. Las **listas desplegables** dejan de usar el menú gris del sistema operativo: ahora todas tienen el mismo estilo propio —redondeado, con sombra, con tilde en la opción elegida— y se manejan igual con mouse o teclado. El cambio se aplica de una sola vez en toda la app (menús de categoría, filtros, estado cosmético, etc.).
- **Otros (identidad premium):** las **ventanas emergentes** (todas: confirmar, formularios, avisos) se ven más prolijas — más aire, título más claro, fondo levemente esmerilado y una sombra más suave que las despega del fondo.
- **Otros (identidad premium):** las **tarjetas** (incluida la de Consulta de IMEI) quedan con bordes más finos y esquinas más suaves, para una lectura más limpia.

## v1.0.257 — 2026-12-18

- **Ventas:** en el buscador del punto de venta, el estado de cada modelo ahora refleja la **mezcla real** de sus unidades disponibles. Si hay nuevos y seminuevos juntos, se ve «Nuevo 3 · Seminuevo 1» (los números suman al stock) en vez de decir «Nuevo 4» como si fueran todos nuevos. Vale para la vista Tarjetas y la Lista.

## v1.0.256 — 2026-12-18

- **Inventario:** en el catálogo de Productos, el estado de cada producto ahora refleja la **mezcla real** de sus unidades disponibles. Si un producto tiene nuevos y seminuevos a la vez, se ven las dos (o tres) etiquetas —Nuevo, Semi, Reac— en vez de decir solo «Nuevo»; el detalle con el conteo por estado aparece al pasar el mouse. Vale para la vista Tarjetas y la Lista.

## v1.0.254 — 2026-12-18

- **Ventas:** buscar en el POS ahora entiende por palabras: escribir «ip 12» encuentra el iPhone 12 sin traer de más los 128/512.
- **Ventas:** en Compras las columnas se leen mejor — Producto más ancha para ver el nombre completo, Cantidad más compacta y con separador de miles, y Costo más ancho para montos grandes.
- **Inventario:** el semáforo de inspección (PhoneCheck) muestra color según el estado: verde «Bien», ámbar «Con observación», rojo «Falla».
- **Inventario:** al abrir «Consultas IMEI» desde una unidad, el IMEI viene precargado; no hay que tipearlo de nuevo.
- **Inventario:** se puede llevar el saldo de cada producto **por ubicación/sector** dentro de una sucursal (no solo el total); los conteos por sector ajustan ese saldo en la misma operación, y si un producto todavía no tiene saldo en una ubicación el conteo se rechaza en vez de inventar dónde estaba.
- **Inventario:** quedan bloqueadas las ediciones viejas de stock (ventas, ajustes, recepciones, edición manual) sobre productos que ya se manejan por ubicación, para que los totales no se pisen.
- **Inventario:** las filas de «Equipos por estado» quedan alineadas en columnas para leerlas de un vistazo.
- **Inventario:** en Unidades, los filtros (Tipo, Estado, Sucursal, Proveedor) muestran un ícono y un punto de color por opción, para reconocer cada estado de un vistazo.
- **Inventario:** en el catálogo de Productos (vista Tarjetas), la capacidad (128GB, 256GB…) se muestra en una cápsula aparte, destacada y sin mezclarse con el nombre.
- **Demo:** el dueño puede recorrer la demo con «Ver como» (Dueño, Gerente, Vendedor, Caja, Técnico, Delivery) sin crear sesiones reales ni tocar datos; la vista Cliente abre el portal público con datos de ejemplo.
- **Otros:** los campos numéricos (montos y cantidades) dejan de verse en tipografía monoespaciada y se leen con la tipografía normal de la app.

## v1.0.253 — 2026-12-02

- **Equipo:** llegó **Asistencia**. Cada persona marca su entrada y su salida del día con una foto desde el celular; la hora la pone el sistema y avisa si llegó tarde o se fue antes. Se marca desde «Mi jornada», en el menú del perfil.
- **Equipo:** el dueño ve en **Configuración → Asistencia** el día con las fotos, el resumen del mes (días trabajados, retrasos y minutos, salidas anticipadas) y arma los horarios por sucursal o por persona. Puede exigir que la marca sea solo desde adentro del local y que lleve foto.
- **Ventas:** el carrito de la computadora quedó más claro: fotos de producto más grandes, el botón «Quitar» con su palabra en vez de un tachito, y «Cobrar» en el verde de la marca, más grande y con flecha.
- **Otros:** la página de inicio pública (la landing) se ve más moderna y limpia: colores más fríos y nítidos, más profundidad en las ventanas de producto y la ficha de verificación de IMEI, y botones más pulidos. Mismas secciones y la misma demo de IMEI.

## v1.0.252 — 2026-11-11

- **Inventario:** en la ficha de un accesorio (o cualquier producto sin IMEI) hay un botón «Sumar stock»: escribís cuántas unidades entran y queda anotado en el historial del producto.
- **Ventas:** el carrito de la computadora muestra la foto de cada producto y el tacho para quitarlo está siempre a la vista.
- **Ventas:** al abrir el detalle de una línea, el «Gs.» del precio ya no se encima sobre el total.
- **Ventas:** el botón de la cámara para escanear el IMEI ya no aparece vacío.

## v1.0.251 — 2026-11-06

- **Otros:** en el celular (web y app), las ventanas ya no se pegan a los bordes: flotan con aire arriba y a los costados. El cobro sigue ocupando toda la pantalla.
- **Otros:** las pestañas como «Todas / Pagadas / Pendientes / Envíos» se leen completas y bajan a un segundo renglón si no entran.
- **Otros:** los nombres largos de productos y proveedores se leen en dos renglones en vez de cortarse con «…».
- **Reportes:** la vista previa del resumen para imprimir ya no pisa los montos en el celular.

## v1.0.250 — 2026-11-04

- **Ventas:** en el carrito, el campo Cliente tiene una X para vaciarlo o quitar el cliente con un toque.
- **Otros:** en la app de iPhone, las ventanas como Cliente quedan arriba del teclado (arreglo del caso que seguía tapado).
- **Otros:** el ingreso con PIN tiene teclas y círculos más grandes en los celulares actuales.

## v1.0.249 — 2026-11-04

- **Otros:** en la app de iPhone, «Continuar con Google» vuelve a funcionar también para quien ya había entrado antes con Google.
- **Otros:** en la app de iPhone, las ventanas (cliente, cobro y demás) suben arriba del teclado y ya no quedan tapadas.
- **Otros:** en la app de iPhone, el ingreso con PIN ocupa toda la pantalla, con números grandes y una entrada animada.

## v1.0.248 — 2026-11-03

- **Otros:** el menú del dueño arranca con Inicio, Pedidos, Stock y Clientes; después siguen Vender, Taller, Finanzas y Configuración.
- **Otros:** en el celular, la barra de abajo del dueño muestra Inicio, Pedidos, Stock y Vender; Clientes y el resto quedan en «Más». Vendedores y cajeros siguen viendo Vender primero.
- **Inventario:** la lista de precios y el comparador traen todos los iPhone hasta el 17 Pro Max: el modelo se busca en vez de escribirse, y la capacidad y el color se eligen según el modelo (también en las fotos del comparador).
- **Inventario:** todos los campos de precio en guaraníes y dólares aceptan solo números y muestran los puntos de miles.

## v1.0.247 — 2026-11-02

- **Equipo:** nuevo rol «Compras» para quien se encarga de comprar: entra directo a Abastecimiento y ve solo las pantallas de compras, preparación, lotes, recepción y métricas.
- **Abastecimiento:** el aviso de venta sin stock ahora le llega al dueño y a las personas con rol Compras de esa sucursal (el gerente ya no lo recibe porque no abre esa pantalla).
- **Abastecimiento:** cada mañana, quien compra recibe un resumen: cuántas ventas sin stock quedan por comprar y cuántas ya pasaron la fecha prometida.

## v1.0.246 — 2026-11-02

- **Abastecimiento:** cuando se vende algo sin stock, a quien compra (dueño o gerente de la sucursal) le llega un aviso al celular: «Hay que comprar …», con la fecha prometida.
- **Abastecimiento:** la campanita muestra cada venta sin stock pendiente de compra; tocándola se abre directo la lista «Ventas sin stock».
- **Ventas:** la fecha que el vendedor promete en un pedido especial ahora se guarda en el pedido y ordena las compras por urgencia.

## v1.0.245 — 2026-10-28

- **Inventario:** en el celular, Modo taller (Stock › Taller) entra completo en pantalla: se ven el modelo y los botones Verificar y Etiqueta, y el buscador tiene su propio renglón.
- **Otros:** en el celular, la lista de precios del Centro de Control muestra el modelo arriba y debajo el estado, el precio y el botón de borrar, sin partir el nombre.
- **Ventas:** si un vendedor vuelve con «atrás» a una pantalla que no le corresponde (por ejemplo Garantías), la app lo lleva a Vender en lugar de quedar en blanco.

## v1.0.244 — 2026-10-28

- **Pedidos:** en Taller desde el celular, «Nueva orden» queda como un botón «+» junto a la búsqueda: la lista de órdenes arranca más arriba.
- **Pedidos:** en el detalle de un pedido, título, estado y botones entran en una sola fila también en pantallas medianas.
- **Otros:** el centro de control de plataforma ya no manda al login de forma intermitente al entrar.

## v1.0.243 — 2026-10-28

- **Otros:** en la computadora, cada sección muestra sus páginas en el menú lateral y ya no se repiten como pestañas arriba. En el celular y con el menú plegado, las pestañas siguen como antes.
- **Finanzas:** Caja, Gastos, Bancos y el resto se abren directamente desde el menú lateral, igual que Inicio.
- **Otros:** los títulos de sección del menú se distinguen más de sus páginas, y la flecha para desplegar ya no se encima con el nombre.
- **Pedidos:** Taller muestra siempre el selector Todo · Tablero · Servicio · Garantías para cambiar de vista sin perderse.

## v1.0.242 — 2026-10-27

- **Otros:** Módulos tiene un diseño nuevo: tarjetas agrupadas, con ilustraciones animadas y un interruptor para activar o desactivar cada módulo.
- **Otros:** en la demo, Configuración ya viene cargada: datos fiscales, sucursales, invitaciones y preferencias de ejemplo.
- **Otros:** la Zona de peligro (archivar o eliminar la empresa) pasó al final de Mi cuenta, en rojo; el campo de contraseña ocupa todo el ancho.
- **Otros:** la ventana «Contacto de la tienda» muestra los campos en una sola columna, con Cancelar y Guardar siempre al pie.
- **Otros:** con el menú lateral plegado, los contadores aparecen como globito sobre el ícono y los íconos ya no se corren.

## v1.0.241 — 2026-10-27

Primera publicación desde v1.0.240: incluye también todo lo anotado más abajo
(venta sin stock, demo, app de iPhone y las secciones v1.0.241 a v1.0.243), que
no había llegado a producción.

- **Otros:** la app tiene un diseño nuevo en todas las pantallas y en la página de inicio: menú lateral oscuro, fondo gris claro y un solo color de acento. Las secciones del menú se abren y cierran como acordeón (Configuración queda igual).
- **Ventas:** Vender es ahora un espacio de trabajo con el catálogo a la izquierda y el ticket a la derecha; «Nueva venta | Trade-In» está en la fila del título y «Cobrar» queda siempre a la vista.
- **Ventas:** en la demo, el ticket cobra el mismo precio de lista que muestra el catálogo; en el celular los buscadores de Vender ya no hacen zoom en iPhone.
- **Clientes · Inventario · Pedidos:** los menús «…» de las listas se ven y se pueden tocar también en la última fila.
- **Otros:** la página de inicio tiene todos sus textos legibles y el menú lateral se puede desplazar cuando una sección tiene muchas opciones.

### Venta sin stock
- Por comprar muestra cada venta sin stock paso a paso: comprar, cargar costo, pagar, recibir y avisar al cliente, con una sola acción por fila.
- El costo cargado después llega a la venta original: la ganancia cuenta en la fecha de la venta.
- Marcar pagado eligiendo la cuenta registra la salida de plata una sola vez; sin permiso de Finanzas queda «ya pagado» y Finanzas asigna la cuenta.
- El cliente ve «Sobre pedido · llega aprox.», «En camino» y «Listo para retirar» en su pedido y en la reimpresión.

### Demo y uso diario
- La demo permite hacer todo: vender, mover stock, activar o desactivar, sin guardar nada al salir.
- Los popups ocupan menos espacio y el campo que se está llenando queda arriba del teclado.
- Las filas de los formularios quedan alineadas en todas las pantallas.
### App de iPhone
- La app de iPhone y la web móvil se ven y se comportan igual en las pantallas principales.
- Las fuentes viajan dentro de la app: se ve igual aunque no haya internet.
- Abrir un pedido ya no abre el teclado ni salta hasta los comentarios.
- Los campos de texto en el celular ya no hacen zoom al tocarlos.

### Clientes y venta sin stock
- Si escribís las etiquetas de un cliente antes de que cargue su ficha, lo escrito ya no se pierde.
- En la demo, el enlace público de un pedido sobre pedido muestra «Estado de tu pedido».
- Dos líneas del mismo producto sin stock generan cada una su compra pendiente en «Por comprar».
- Los montos grandes en la fila de pago se ven completos y el detalle del pedido en el celular ya no se corta por la derecha.
## v1.0.243 — 2026-10-23

- **Clientes:** cada cliente muestra su historial completo con totales (gastado, ticket promedio, última compra); cada IMEI dice a quién se compró, a quién se vendió y cuánto se ganó; proveedor y vendedor con su resumen. Nombres desde RUC/CI como «Nombres Apellidos» en toda la app y nombre de fantasía para empresas y proveedores.
- **Pedidos:** detalle estilo Shopify: «Imprimir» recuerda el formato de cada usuario, tarjeta de pago con «Cobrar» y aviso de pago, comentarios internos del equipo, notas editables y cambiar o quitar el cliente.
- **Ventas:** foto del comprobante desde el cobro del POS; el IMEI elegido queda apartado 5 minutos sin elegir cliente.
- **Impresión:** etiqueta de envío 10 × 15 cm (tamaño Mercado Libre) desde Delivery y el pedido, con QR y código de barras.
- **Otros:** Trade-In con catálogo Apple, valores de toma por modelo y capacidad, edición masiva, cotizador y cotización con el equipo del cliente y el faltante; pulido visual (botón principal verde, estados con el mismo color, fechas claras).

## v1.0.242 — 2026-10-22

- **Otros:** la app de iPhone muestra lo mismo que la web (Stock, Compras, Taller, Finanzas, Análisis, Inicio) según los módulos de cada empresa; sin alta de tienda ni planes dentro de la app por reglas de Apple.
- **Otros:** el ingreso con Google en la app de iPhone vuelve a funcionar.
- **Otros:** la pantalla de código es más grande y animada; con un correo compartido de la empresa, cada vendedor entra con su código y el sistema lo reconoce («Hola, Nombre»).
- **Impresión:** los QR de comprobantes, seguimiento, cotizaciones y etiquetas llevan el logo de la tienda en el centro.

## v1.0.241 — 2026-10-21

- **Ventas:** el POS tiene diseño nuevo: catálogo y ticket lado a lado con el total y «Cobrar» siempre a la vista, y un «Falta cobrar» grande que baja con cada pago. En el celular, el cobro y la venta registrada se ven más claros, con el vuelto grande.
- **Pedidos y Clientes:** listados con una sola barra (búsqueda, pestañas de estado, orden), página de pedido y de cliente al estilo Shopify con columna lateral y flechas anterior/siguiente.
- **Inventario e Inicio:** Productos y Stock con barra única y ficha con lateral; Inicio saluda y ofrece accesos grandes a Vender, Pedidos, Clientes y Stock.
- **Impresión:** comprobantes, cotizaciones, remitos, etiquetas y los correos al cliente comparten el encabezado y pie del comprobante premium.
- **Otros:** landing y Configuración rediseñadas con animaciones suaves (se apagan si el equipo pide menos movimiento), teclado de PIN grande como en iPhone, popups iguales en toda la app y una Biblioteca interna de componentes para el dueño.

- **Rediseño, segunda parte:** Finanzas, Análisis, Cotizaciones, Precios, Compras, Recepción, Delivery, Taller y Garantías tienen el mismo diseño; todas las ventanas usan el mismo marco (X roja, botones abajo, hoja desde abajo en el celular, aviso antes de descartar cambios).
- **Inicio:** Operaciones se abre dentro de la app, sin recargar ni perder el menú.
- **Clientes:** en la venta, escribir una cédula o RUC nuevo y apretar Enter trae el nombre («Nombres Apellidos») y abre el alta ya rellena.
- **Portal del cliente:** pedido, cotización, garantía e informe con el estilo del comprobante premium.
- **Demo:** se entra como Dueño o Vendedor y se cambia de rol con «Ver como»; todas las pantallas tienen datos y funcionan.

## v1.0.241 — 2026-10-22

- **Otros:** Configuración › Módulos: cada negocio activa lo que usa (Taller, Delivery, Mayoristas, Venta a crédito, Inventario por unidades, Venta sin stock, Impresión Pro y más). El menú queda en 7 secciones y Configuración en 9 grupos. Los negocios existentes conservan todo lo que ya usaban.
- **Otros:** aspecto nuevo en toda la app: tarjetas con sombra suave, listas sin grilla, modo oscuro de verdad; Finanzas, Compras, Análisis, Comisiones y Promociones rediseñadas a fondo.
- **Ventas:** el POS ocupa toda la pantalla, permite ver el catálogo en lista o cuadrícula, muestra el stock por condición y el cobro se divide con toques (Saldo, Mitad, Recibido). Volver a productos y Nueva venta siempre a la vista.
- **Finanzas:** verificación de pagos por PIX, USDT y transferencia con comprobante (Autorizaciones › Pagos y Finanzas › Verificación del día, con diferencias). Nadie aprueba su propio cobro y el pedido no se entrega con un pago en verificación. Venta a crédito con tolerancia sobre el límite y fecha de cobro.
- **Clientes:** consulta de RUC directa sin confirmación; solo gerencia cambia límite de crédito, plazo o tipo mayorista. Mensajes listos por WhatsApp y correo en cada estado e Impresión Pro con galería de diseños.
- **Otros:** demo completa con historia de 4 meses, datos siempre en hoy/ayer/semana/mes, QR de seguimiento que abre en cualquier celular y entrada como Dueño o Vendedor con «Ver como».

## v1.0.240 — 2026-10-21

- **Inventario:** un IMEI incompleto o con dígito de control incorrecto muestra un aviso y no devuelve consultas ajenas a ese filtro; la ficha valida antes de buscar el historial.
- **Ventas:** el catálogo muestra el precio aplicable a una unidad, su lista de origen y el stock disponible por sucursal. Al cambiar de cliente se actualiza la referencia; elegir variantes y cobrar conserva el cálculo de la venta.
- **Demo:** la auditoría de una caja y su saldo esperado consideran las ventas del operador que abrió ese turno; las consultas generales conservan todos los operadores.
- **Conexiones IA:** se incorpora la base para autorizar consultas y cambios mediante conectores, con permisos de la empresa, propuesta previa y confirmación. Permanece desactivada hasta configurar y verificar los clientes externos y el mantenimiento; todavía no se habilitan conexiones reales de Claude ni ChatGPT.

## v1.0.239 — 2026-10-21

- **Acceso:** los operadores que ingresaron por invitación pueden desbloquear su pantalla con su propio PIN. Un PIN equivocado permite reintentar conservando la venta; un acceso vencido o revocado pide volver a ingresar.
- **Impresión:** los informes cerrados dejan de consultar el agente local. Si el agente se inicia después de un intento fallido, una nueva impresión vuelve a detectarlo de inmediato.
- **Inventario:** administradores y gerentes autorizados pueden corregir modelo, capacidad y color del catálogo Apple desde la ficha de una unidad disponible, con confirmación explícita del alcance sobre todo el producto. Los comprobantes históricos conservan sus datos.

## v1.0.238 — 2026-10-20

- **Acceso:** al intentar desbloquear con una sesión de empresa ausente o vencida, el aviso indica cerrar sesión y volver a ingresar; los rechazos de PIN conservan su tratamiento separado.
- **Clientes y proveedores:** la consulta de RUC admite respuestas con estado opcional, conserva la identidad fiscal y consulta al proveedor sin depender de sus cookies de sesión.

## v1.0.237 — 2026-10-20

- **Clientes:** la demo permite crear y conservar clientes durante la sesión demo; al cerrar su ficha, el foco vuelve a un control visible para continuar trabajando.
- **Cobros:** las tarjetas de cuentas ordenan nombre, medio y estado para evitar que se superpongan en celulares.
- **Demo:** el encabezado ocupa menos espacio y conserva accesibles el cambio de vista y las acciones principales.
- **Compras:** los proveedores recién creados aparecen al abrir una compra sin recargar; sus fichas priorizan RUC y teléfono, incluso con ciudades largas.
- **Selectores:** las fichas de clientes y proveedores se adaptan a pantallas angostas y permiten cambiar o quitar la selección sin perder el foco.

## v1.0.236 — 2026-10-20

- **Ventas:** la venta rápida conserva espacio para catálogo, carrito y cobro; la ficha del cliente permite editar el nombre visible sin mezclarlo con su identidad fiscal.
- **Clientes:** la búsqueda y la selección de clientes invalidan respuestas tardías; elegir un borrador o cliente no puede cambiar la ficha por una coincidencia de homónimos.
- **Cobros:** las cuentas de cobro se seleccionan explícitamente y cada pago conserva su cuenta, importe y estado.
- **Fiscal:** el POS conserva nombre oficial, RUC/CI y dirección fiscal mientras permite un nombre visible para el mostrador, con confirmación y reintento controlado.
- **Responsive:** la experiencia de cobro y los diálogos de cliente fueron revisados en mobile y desktop, claro y oscuro.

## v1.0.235 — 2026-10-20

- **Demo y finanzas:** la demostración presenta cuentas bancarias ficticias coherentes, datos RUC de ejemplo y valores que se conservan al volver a abrirla, sin mezclarlos con una empresa real.
- **Configuración:** el espacio de trabajo de Configuración comienza más arriba y mantiene visibles sus secciones a 430 px, tablet y escritorio.
- **Inventario:** SKU e identificadores largos se ajustan dentro de las filas; la selección del encabezado conserva un objetivo táctil cómodo sin empujar el listado.
- **Landing:** las vistas de Delivery y Facturación futura se adaptan a celulares angostos sin cortar textos ni desbordar tarjetas.

---

## v1.0.234 — 2026-10-20

- **Pedidos:** el encabezado de detalle alinea navegación, estado, impresión, comprobante, acciones y sucursal en una misma línea visual.
- **Responsive:** los controles mantienen objetivos táctiles de 44 px y se reordenan en pantallas angostas sin overflow horizontal.
- **Experiencia:** el encabezado compartido conserva la misma jerarquía en claro y oscuro, escritorio, tablet y celular.

## v1.0.233 — 2026-10-20

- **Ventas:** el POS mantiene visibles el catálogo, el carrito y el pie de cobro cuando se abren los detalles del cliente, con controles utilizables en escritorio y celular.
- **Clientes:** la ficha evita guardados duplicados durante consultas RUC, confirmación y direcciones; los datos devueltos por el servidor conservan la identidad y las direcciones verificadas.
- **Módulos y catálogo:** la tienda de módulos muestra previews persistentes y la navegación de configuración conserva sus accesos sin solapamientos.


## v1.0.232 — 2026-10-18

- **Landing:** ahora incluye ejemplos visuales de siete áreas de MobOS, adaptados a celular, tablet y escritorio. Los datos son ficticios y se identifican como muestras para que no se confundan con la actividad de una tienda.
- **Inventario:** los conteos admiten alcance parcial o completo y pueden asociarse a un sector. Aplicar un ajuste requiere motivo y queda en auditoría; los reintentos no duplican el ajuste. En conteos por sector se verifican equipos con serie; las cantidades sin serie siguen controlándose por sucursal hasta contar con saldos vinculados a cada ubicación.

## v1.0.231 — 2026-10-16

- **Diseño en web móvil y iPhone:** el acceso conserva el aviso de espera correcto y muestra progreso solo en el método elegido. Cobrar ocupa toda la pantalla sin desplazarse fuera del borde; Clientes y Mi cuenta mantienen alineación y controles comunes, conservando las opciones propias del iPhone.

- **Fotos privadas:** cambiar de empresa, sucursal, usuario o permisos retira las fotos del acceso anterior, también al cerrar sesión. Una descarga anterior no vuelve a mostrarlas ni reemplaza una imagen recién autorizada.
- **Garantías y remitos:** el documento muestra la marca autorizada de su empresa, con la variante apropiada para el tema. Cambiar de enlace retira el contenido y el logo anteriores mientras carga el documento nuevo.
- **Lectura en celular:** los textos pequeños de la landing y los datos de IMEI tienen un tamaño más legible. Los atajos del punto de venta conservan contraste en ambos temas sin cambiar las acciones.
- **Fotos de productos:** antes de subir cada foto podés elegir el encuadre, mover y ajustar la imagen; cancelar conserva las fotos anteriores. La foto y su miniatura se generan en el servidor desde la misma imagen validada. Archivos incompletos, animados o excesivos se rechazan; las fotos ya guardadas se conservan.
- **Comprobante rapido de Vendidos:** usa el mismo documento premium para la impresora compatible y el respaldo HTML/PDF. Cambiar de empresa durante la preparacion cancela el documento anterior.
- **Fotos en mas vistas:** las cotizaciones muestran la miniatura del primer producto vinculado y la ficha del producto por QR muestra su foto al ingresar con una sesion autorizada.

## v1.0.230 — 2026-10-16

- **Cambiar de usuario:** el PIN del vendedor usa el teclado táctil de MobOS también al elegir otra persona. Cambiar de persona limpia el código anterior y una verificación en curso evita envíos duplicados.
- **Demo:** los perfiles de Aurora muestran teléfonos, sucursales, roles y la información comercial disponible. La marca se adapta al tema claro y oscuro; los cambios de la sesión se conservan al volver a preparar sus datos.
- **Datos de la demo:** cambiar de usuario o sucursal conserva las ediciones de la demostración en memoria. Salir o recargar vuelve a los datos iniciales; todavía solo está habilitada Aurora.
- **Centro de control:** el menú de plataforma se puede plegar, conserva el período elegido al cambiar de sección y permite cerrar sesión desde el encabezado. Su preferencia de menú es independiente de la gestión de la empresa.
- **Documentos de clientes:** nombres y números de serie largos se muestran completos. Garantías y remitos identifican la sucursal disponible, y la cotización conserva botones e importes legibles en celular y escritorio.
- **Impresión:** podés guardar y recuperar plantillas por empresa o sucursal, elegir medidas, orientación, márgenes y posiciones, duplicar diseños y restablecer el formato incorporado. Si otra sesión editó la plantilla, la app avisa antes de sobrescribirla.
- **Etiquetas:** Productos, Stock y Taller permiten elegir el diseño guardado para vista previa y PDF individual o por lote, conservando medidas, códigos e IMEI. Cambiar de empresa descarta la selección anterior. El soporte y la calibración de cada impresora física siguen pendientes; una salida incompatible no se envía como si fuera compatible.
- **Comprobantes:** el diseño personalizado conserva el contenido y los importes del comprobante existente. Cambiar el nivel durante una exportación descarta el resultado anterior y deja disponibles los controles para el intento nuevo.
- **Salida de impresión:** comprobantes y etiquetas habituales envían el mismo diseño de la vista previa a una ZKP8008 declarada de 80 mm. Los lotes conservan orden, QR, cortes y copias; cambiar de empresa durante la preparación descarta el trabajo anterior. Para otros equipos o tamaños se avisa antes de enviar y se ofrece PDF o diálogo de impresión. La calibración y prueba física siguen pendientes.

## v1.0.229 — 2026-10-15

- **Buscador:** buscar cotizaciones conserva la sesión y consulta únicamente las secciones habilitadas para tu usuario.

- **Elección de IMEI:** si cambia el acceso al stock, se cierra el selector con una explicación y la venta espera que verifiques la sesión.

- **Reabrir la app:** una sesión de vendedor conserva sus pedidos y catálogo al recargar; el selector de empresas consulta solo cuando la cuenta puede gestionarlas. La foto se actualiza después de validar el contexto. La entrada demo conserva perfiles y teclado táctil sin desplazamiento en el formato móvil revisado.

- **Cotizaciones y recepción:** convertir una cotización demo conserva su descuento en el pedido, saldo y ficha del cliente. La tarjeta de recepción cuenta solo los IMEI que faltan completar.

- **Ingreso móvil:** el PIN usa una pantalla completa con tienda, sucursal y teclado circular propio; tocarlo no abre el teclado del teléfono. El login normal cabe sin deslizar y mantiene visibles la demo, recuperación y avisos legales. El texto ampliado y el alta extensa conservan desplazamiento accesible.

- **Enlaces de clientes:** carrito, informe y alternativa muestran la marca y el contacto de su sucursal. Los logos respetan el acceso del documento y el vencimiento o revocación del enlace; el checkout usa el teléfono de la sucursal.

- **Remitos compartidos:** las observaciones internas del traslado y la recepción permanecen en la gestión privada; el enlace del cliente conserva la confirmación de recepción.

- **Accesibilidad:** al abrir un editor sobre una ficha, se anuncia una sola ventana activa. Al cerrarlo, el foco vuelve al botón que lo abrió.

- **Datos sin conexión:** la copia privada queda separada por usuario, empresa, sucursal y permisos. Salir o perder acceso retira los datos privados y conserva las ventas pendientes de sincronizar. Las respuestas de la sesión anterior no alimentan la nueva.

- **Impresión:** las hojas, recibos y etiquetas toman el color de la empresa; los colores demasiado claros o inválidos conservan el color legible de respaldo. Las hojas de estación usan la misma identidad.
- **Seguridad web:** cambiar de sesión ya no permite recuperar respuestas privadas del caché del navegador. La página inicial sigue disponible sin conexión.

- **Celular, tablet y escritorio:** Taller muestra antes las órdenes y vuelve desde arriba; Productos cabe en tablet. Clientes y Stock conservan filas compactas, controles cómodos y estados legibles en ambos temas. Vender conserva íconos por categoría cuando falta la foto. Las vistas de clientes revisadas mejoran contraste, botones y nombres completos sin cambiar los impresos. La demo consulta RUC reales en OwnData y conserva el nombre fiscal aceptado; permite guardar, reabrir y editar identidades localmente. El editor fiscal se adapta al teclado del iPhone para mantener alcanzables los campos y Guardar.
- **Compras y demo:** los filtros se reúnen en una hoja del celular, el paso actual queda visible y preparación/recepción tienen controles táctiles de 44 px. La revisión del IMEI se explica con palabras simples. Las demos nuevas incluyen 60 teléfonos y las sesiones guardadas se conservan.
- **Cobrar:** los botones indican cuándo están listos al cambiar de paso; el primer toque disponible avanza y se mantiene la protección contra cobros duplicados.
- **Caja:** la auditoría demo respeta el día de Paraguay también después de las 21:00. Corregir un pago de una caja cerrada aplica el ajuste al efectivo de hoy del cobrador original, conserva el cierre anterior y no cuenta otra venta. Abrir, cerrar y corregir al mismo tiempo se coordinan para conservar el saldo. El motivo y quién corrigió quedan en el historial.
- **Acceso y políticas:** al pedir salir o cambiar usuario desde el PIN, los datos de ventas permanecen ocultos. Los enlaces de vuelta del login y las notificaciones rechazan destinos que escapan de MobOS. Editar las políticas exige la cuenta propietaria vinculada al perfil activo de esa empresa; el rol administrador por sí solo no alcanza. La página pública mantiene el acceso sin sesión.

## v1.0.228 — 2026-10-15

- **Reparto:** tarifas con vigencia, varios viajes por pedido y cierre semanal del repartidor; los ajustes dejan motivo e historial y el cobro al cliente se mantiene separado.
- **Inventario:** el dueño elige quién puede verificar stock y qué datos adicionales registrar; cada verificación conserva quién la hizo y cuándo. Los ciclos de batería se cargan en la recepción rápida y aparecen en las etiquetas.
- **Celular:** Stock deja más equipos a la vista desde el inicio y actualiza la vista al cambiar el día en Paraguay. Pedidos, cobros, carrito y comprobantes tienen controles compactos y alineados, con importes completos y espacio para la barra inferior.
- **Acceso en iPhone:** el PIN usa un teclado táctil de la app; al volver a entrar se descartan verificaciones anteriores y cerrar sesión limpia las credenciales locales antes de salir.
- **Cuentas de cobro:** las cuentas de ejemplo originales se retiran con respaldo, sin borrar movimientos históricos ni cuentas personalizadas, y no vuelven a crearse al abrir el selector.
- **Finanzas:** declaración y verificación de cobros por día y sucursal, con diferencias justificadas e historial; registrar una declaración no crea un cobro.
- **Demo:** las fechas siguen el reloj actual de Paraguay, sin ejemplos en el futuro. Los pedidos conservan todos sus productos, pagos y saldo al volver a abrirlos, incluso al completar un pago parcial.
- **Clientes y proveedores:** campo de RUC compacto con descarte antes de aplicar y buscador de proveedores compartido; los bancos usan un catálogo común, con respaldo al normalizar nombres inequívocos.
- **Impresión:** la prueba utiliza el encabezado y pie del negocio y conserva el diagnóstico, el QR y el corte. En iPhone, compartir el comprobante abre la hoja nativa con el archivo y limpia la copia temporal al cerrarla.
- **Servidor:** se corrige una diferencia del esquema de IMEI, se actualiza una dependencia de seguridad y la compilación recupera el registro de novedades cuando el proveedor lo reubica.

## v1.0.227 — 2026-10-15

- **Análisis:** vuelve Ventas del día, con productos, vendedores y cobros por cuenta y sucursal; los días con más de 500 pedidos se cuentan completos.
- **Equipo:** el encabezado permite ver qué otras personas de la empresa están conectadas.
- **Servidor:** actualización de seguridad y compatibilidad de las rutas existentes.

- **iPhone:** app para Vender, Pedidos, Clientes y Configuración, con escáner, comprobantes para compartir y notificaciones.
- **Acceso:** Apple y Google usan un código del servidor que vence a los cinco minutos y sirve una sola vez; también protege la confirmación de borrado de cuenta.
- **Seguridad:** vincular otra identidad de Apple requiere confirmar el PIN o la contraseña y queda registrado. El servidor avisa si falta el cifrado necesario para guardar el permiso de revocación de Apple.
- **PIN:** casillas centradas con respuesta al escribir y al equivocarse; el aviso de la demo tiene su propio espacio y la entrada cabe en el celular.

## v1.0.226 — 2026-10-14

Rediseño de toda la aplicación y varias empresas bajo una misma cuenta.

- **Varias empresas:** un dueño puede tener más de una empresa y cambiar entre ellas desde el encabezado; cada empresa tiene su propio plan, y crear una nueva lleva directo a definir su PIN.
- **Navegación:** el menú tiene las mismas secciones para todos los roles, cada pantalla muestra un solo título y una sola fila de pestañas; la campana de avisos, la sucursal y el modo claro/oscuro quedan arriba a la derecha, y el menú plegado queda como una columna de íconos.
- **Vender:** el catálogo muestra más productos a la vista y carga por páginas aunque haya miles; las pestañas muestran cuántos hay en cada una, el cliente va arriba, y el carrito y el cobro quedan juntos con un solo Total, Pagado y Pendiente; gift cards y ventas suspendidas quedan al lado de Suspender venta.
- **Inicio y Análisis:** gráficos nuevos de ventas, reportes y productos ganadores; el pago confirmado, la entrega y la cuota cobrada se celebran con una animación breve.
- **Acceso:** login y entrada a la demo rediseñados; los códigos se cargan en casillas, se pueden pegar completos y se validan al instante.
- **Permisos:** el dueño decide si vendedores y caja ven costos (por defecto sí), en Configuración › Permisos; cuando está apagado, los costos no aparecen en ninguna pantalla ni en los pedidos.
- **Finanzas:** Caja, Cuotas, Créditos y Comisiones muestran los importes completos, aun los de mil millones, sin cortes ni desplazamiento lateral en el celular; el botón de WhatsApp de Cuotas se lee bien con luz.
- **Inicio y Ventas:** las cifras del día caben en una tira compacta, «Para resolver hoy» queda alineado y un pedido abierto ya no se cierra solo si cambia el filtro o la búsqueda.
- **Stock:** Unidades, Productos, Traslados, Control y Precios se eligen como pestañas; en Precios, las vistas Listas, Lista por modelo, Comparador y Centro de Control quedan en la barra de herramientas de cada pantalla.
- **Configuración:** las secciones se reúnen en un solo lugar, con Impresión y dispositivos en su propia sección.

## v1.0.225 — 2026-10-12

Versión preparada en rama para revisión y verificación; publicación pendiente.

- **Navegación:** cinco secciones principales compactas y contextos adaptados al móvil mantienen a mano las herramientas de cada rol.
- **Inventario:** la identidad completa del equipo se presenta en una línea, con marca, modelo, variante y estado; las vistas de stock se eligen desde un selector agrupado.
- **Clientes y facturación:** la consulta de RUC queda reservada al dueño y conserva la revisión del cliente, separada de la identidad del titular fiscal.
- **Pedidos:** los accesos redirigen automáticamente al pedido correspondiente, conservando el recorrido de venta y su detalle.
- **Finanzas:** los importes de hasta 100 millones mantienen su lectura y controles en pantallas pequeñas; el perfil reúne usuario, empresa y bloqueo inmediato.

## v1.0.224 — 2026-10-03
- **Otros (#338):** las pruebas de borradores del POS y de la actualización Inventario→POS siguen los menús nuevos («Más» y «Productos (stock)»); se terminan los últimos falsos rojos del CI.

## v1.0.223 — 2026-10-03
- **Impresión (#336):** la **IP de la impresora** vuelve a validarse al guardar (ej. 192.168.1.23): ya no se acepta una dirección mal formada.
- **Mi cuenta (#340):** las sesiones de equipos **Linux** (incluido el entorno de CI) se reconocen por su distro en vez de figurar como «Sistema desconocido».
- **Otros (#337/#339):** pruebas estabilizadas: la auditoría responsive ya no cuenta el contenido de menús cerrados, y la ficha móvil del inventario y los avisos de impresión usan el contrato vigente.

## v1.0.222 — 2026-10-03
- **Clientes/POS (#334):** la **consulta de RUC** en la venta ya no pierde el resultado si el formulario se refresca mientras responde: la razón social queda disponible para confirmar.
- **Otros (#333/#335):** las pruebas automáticas corren ahora en **4 bloques** con **40 minutos** de margen (antes dos morían por tiempo) y la prueba de listas de precios deja de trabarse con el carrito fijo del POS; el solapamiento a alturas cortas queda documentado para el dominio POS.

## v1.0.221 — 2026-10-03
- **Otros (#333):** las pruebas automáticas de la app se reparten por **duración real** y los tres bloques quedan parejos (~18 min); el límite de tiempo sube a 30 min para que el **CI deje de cortarse** por timeout.

## v1.0.220 — 2026-10-03
- **Impresión (#330):** el **QR de los tickets térmicos** sale con la corrección y el tamaño que exige la prueba física (corrección **H**, módulo **7**), tras un triage completo del camino del QR (vinculación, informes, destinos y comprobantes).
- **Inventario (#331):** las **autorizaciones de stock** se ven y resuelven dentro de Inventario: bandeja con unidad/pedido, motivo, quién pide y antigüedad; aprobar/rechazar con el **motivo junto al campo**, historial corto y estado vacío claro.
- **Inventario · vendedor (#332):** la sección queda con **dos vistas conmutables** — **Unidades** (IMEI/serial) y **Productos** (stock) — con los enlaces directos intactos y el switch de Unidades **solo para quien puede abrirlo**.
- **Otros:** biblioteca interna actualizada (**owncoding-ui v0.63.1**, chequeo de IMEI reutilizable).

## v1.0.219 — 2026-10-03
- **Taller (#315):** una sola jerarquía: la lista general queda con **filtros compactos** y cada reparación concentra sus **etapas, inspección y acciones** en un panel de detalle; las plantillas de WhatsApp salen con datos.
- **Trade-In (#316):** el detalle deja de empujar la lista: vive en un **panel con encabezado real** (modelo, estado y valores) y el **valor de toma** se carga en un modal.
- **Portal del cliente (#317):** en escritorio el portal usa **dos columnas** (resumen fijo como lateral y movimiento como columna principal); en móvil mantiene la lectura de siempre.
- **Clientes · diálogos (#323):** altas de cliente, ficha, rechazo de solicitudes, unificación, campañas y rendición de delivery adoptan el **modal estándar**: **error junto al campo**, confirmación al cerrar con cambios y **resultado canónico** en pantalla.

## v1.0.218 — 2026-10-03
- **Finanzas (#323):** el editor de plantillas de WhatsApp adopta el **modal estándar**: el error aparece **junto al campo** (nombre y mensaje), avisa al cerrar con cambios y el pie queda con **una sola acción primaria**; mismas validaciones de negocio.
- **Otros (#328):** la entrada a la demo queda en **cápsulas compactas** (2 en celular, 3 en escritorio) y en un móvil de 390×844 **entra sin scroll**, con toques de 44 px y el PIN siempre visible.

## v1.0.217 — 2026-10-03
- **Inventario (#329):** en el celular la lista de equipos se prueba contra su **tarjeta móvil real** (IMEI completo y verificación) y en escritorio sigue el tile con **grado y candados**; se terminaron los falsos rojos de esa prueba en CI.
- **Landing (#327):** en mobile/tablet el hero arranca **más cerca del header** (32 px) y el atajo desde el logo deja la pill **debajo del header**, sin que la tape; con capturas antes/después.

## v1.0.216 — 2026-10-02
- **Impresión (#204):** el monitor de trabajos con problema identifica cada trabajo por su **referencia**, así se distingue de un vistazo cuál es en lugar de mostrarlos todos como «Comprobante»; un trabajo **incierto** se muestra honesto y no se cancela por error.
- **Otros (#204):** menos falsos rojos en las pruebas: la prueba de la **caché sin backend** ya no depende de una carrera del refresco automático de 20 s.

## v1.0.215 — 2026-10-02
- **Clientes (#314):** la demo de **cotizaciones** se puede recorrer de punta a punta: ejemplos en distintas etapas, **modal** con etiquetas claras y **vista previa** del documento antes de guardar o enviar; la conversión a pedido y la aprobación desde el portal quedan cubiertas con capturas en claro, oscuro y móvil.
- **Búsqueda global (#296):** en la demo la búsqueda **funciona sin backend** y los avisos distinguen tres estados: **sin resultados**, **servicio no disponible** (con reintento que recupera) y **error de conexión** (con reintento disponible).
- **Abastecimiento e Inventario (#250/#254/#259):** el **filtro por prioridad** de Por comprar usa la prioridad efectiva; la **asignación en bloque** muestra su progreso en la barra en lugar del aviso pasajero; y el **buscador de proveedores** de recepción ya no repone la selección al guardar, con últimos usados por abreviatura o nombre.
- **Otros (#301/#326):** menos falsos positivos en las pruebas: el test del webhook AEX deja de depender de la zona horaria del equipo y el CI reintenta una vez los casos intermitentes, dejando registro para no ocultarlos.

## v1.0.214 — 2026-10-02
- **Configuración (#298):** una sola **navegación con texto** y **edición bajo demanda**: las tarjetas arrancan en modo lectura y «Editar» abre el formulario con lo guardado.
- **Organización y Equipo (#299):** Organización queda dividida **por tareas** (Datos generales · Identidad visual · Sucursales y depósitos · Datos fiscales · Numeración · Zona de peligro) y Equipo usa **pestañas** (Miembros · Invitaciones · Permisos · Rendimiento); los **roles quedan unificados** en toda la app.
- **Mi cuenta (#300):** las **sesiones** se leen en lenguaje claro, el avatar tiene **una sola foto** y la **zona destructiva** queda separada y explicada.
- **Sistema y Auditoría (#301):** los **contadores coinciden con sus listas**, las fechas van en hora de **Asunción** y la auditoría se lee sin jerga: severidad visible, sin «Inventario» duplicado y con los **detalles técnicos plegados**; AEX sin claves lo dice en vez de parecer «en orden».
- **Diálogos (#323, plataforma):** Horario, Sucursales y el diálogo destructivo adoptan el **modal estándar** (confirmación al cerrar con cambios y errores junto al campo).

## v1.0.213 — 2026-10-02
- **Validación global (#297):** ninguna acción se habilita con datos incompletos — gastos, compras, impresoras, promociones, traslados y conteos indican **qué falta** junto al campo y en el botón, y con **total en Gs 0** no se cargan pagos ni se canjean gift cards; la **API rechaza un conteo sin equipos** escaneados.
- **Inventario móvil (#304):** en el celular cada equipo es una **tarjeta compacta** (el trabajo primero) y en escritorio la **tabla completa** vuelve a mostrar todo; el switch Productos/Unidades se oculta en mobile para que el primer equipo entre en pantalla.
- **Centro de Control (#303) y diálogos de Inventario (#323):** el Centro de Control se abre desde **Lista por modelo** y **Comparador**, y los diálogos de Inventario usan el **modal/drawer estándar** (campos ordenados, confirmación al cerrar con cambios y resultado unificado).
- **Demo completa (#302):** Delivery y Abastecimiento de la demo dejan de tener placeholders y comparten **datos coherentes** con el resto del panel.

## v1.0.212 — 2026-10-02
- **Inventario (#305):** el módulo queda con **una sola barra** (identidad, búsqueda, filtros y acciones juntas) y las secundarias en **«Más»**; la tabla muestra **IMEI completo, verificación y estado sin truncar** y en mobile el orden ya no se corta.
- **Clientes y Pedidos (#313):** los listados muestran **solo códigos humanos** (se terminaron los «demo-ven…»), cada pedido tiene **una acción principal** con la vista rápida aparte, y las filas se leen completas en mobile.
- **Ayuda y landing (#321/#322):** **Ayuda** abre por **tareas frecuentes**, con atajos reales y avisos de demo; la **landing** quedó reorganizada y más corta, con **menú móvil**, capturas reales y **pie legal**.
- **Diálogos (#323):** impresoras, precios/autorizaciones, inventario y clientes adoptan el **modal/drawer estándar** (confirmación al cerrar con cambios, error junto al campo y **resultado unificado** al imprimir).
- **Demo y sistema (#324/#295/#326):** la demo usa **una sola fuente de verdad** para ventas, clientes, proveedores, abastecimiento y equipo; la **página pública de estado** deja de anunciar degradación cuando solo falta sesión o el chequeo no es verificable, y se estabilizó la **falla intermitente del avatar** en las pruebas.

## v1.0.211 — 2026-10-02
- **POS (#308/#309):** la venta pide **variante e IMEI exactos** (o «vender sin IMEI» explícito) y quedó ordenada como **una sola página de trabajo**: producto y búsqueda primero, cliente después, y carrito y cobro siempre a la vista; gift cards, analytics y ventas suspendidas viven en **«Más»**.
- **Compras (#307):** proveedores coherentes en la demo, **alta rápida en cajón** con campos identificados, etiquetas con **una sola acción primaria** y menú secundario, y **copiar precios con vista previa** antes de aplicar.
- **Finanzas (#311) e Inicio (#310):** el **cierre de caja es guiado** (modo rápido o por denominación, con diferencias claras) y **Inicio** quedó con indicadores compactos y el verde solo como acento.
- **Clientes (#312) y Sistema visual (#320):** la **ficha del cliente** mantiene acciones y pestañas fijas al recorrer, y todas las páginas quedan con **un solo título y un solo pie** (la barra de módulo ya no repite el encabezado).
- **Impresión (#319):** Dispositivos muestra la **presencia real de los puentes**, con acciones, diagnóstico y ruteo en un solo lugar.

## v1.0.210 — 2026-10-02
- **Impresión (#318):** el **comprobante del pedido** se arma con los **datos reales de la venta** (empresa, cliente, número, artículos y total, también en las ventas viejas de la demo) y se muestra en un **modal con encabezado y pie fijos**: el papel se ve completo, sin cortes, y se imprime o comparte desde ahí.
- **Taller y superficies por rol (#325):** recorrido completo de las pantallas por rol en **390 px**: taller, reparto, productos, cotizaciones y portales públicos quedaron **sin scroll horizontal, sin elementos cortados y con áreas táctiles de 44 px** en mobile (incluido el enlace del pie institucional).
- **Inventario (#306):** la **ficha del producto** quedó ordenada **por secciones** y el **kardex** se puede verificar en la demo con su movimiento real.
- **Componentes (#323):** la app adopta el **modal/drawer estándar** de la biblioteca (v0.62.0): encabezado, cuerpo desplazable y **pie fijo** en todos los diálogos, con confirmación al cerrar si hay cambios y resultados unificados; los **toasts ya no tapan los botones** del pie.

## v1.0.209 — 2026-09-29
- **Pie institucional (#292):** el pie llega a **todas las páginas públicas y tokenizadas** (cuenta, pedido, garantía, cotización, remito, informe, carrito, producto, alternativa, prueba y portal) con marca, **versión** y crédito desde `brand.js`, vía el puente único a la biblioteca; capturas antes/después (0/12 → 12/12).
- **Componentes (#293):** la app fija la biblioteca **v0.51.0** (11 **reglas transversales** y formato de notificaciones); la adopción en la app de bandeja, aviso de versión nueva y plantillas queda documentada como pendiente.

## v1.0.208 — 2026-09-29
- **Pie institucional (#291):** la app adopta el **objeto único de la biblioteca v0.50.0**: versión de la app + crédito **«Desarrollado por Owncoding»** con enlace (área táctil 44), y la regla queda documentada en la biblioteca (`REGLAS.md §14` + checklist). **Pendiente de adopción** en las páginas públicas/tokenizadas (siguiente lote, listado en `docs/AUDITORIA-DUPLICACION.md`).

## v1.0.207 — 2026-09-28
- **Mi cuenta (#290):** al **quitar la foto de perfil**, deja de verse la foto anterior en todos lados (se limpiaba recién al recargar). Corrige el rojo de CI que quedó de la .206.

## v1.0.206 — 2026-09-28
- **CI (#288):** corregido el **typecheck** del backend (test A4 del tránsito) y del **instalador del agente de impresión**: main vuelve a compilar limpio.
- **Mobile (#289 · #249):** el **toggle de tema** y el botón **volver** de la demo llegan al **mínimo táctil de 44 px** (cierre del hallazgo de la auditoría).

## v1.0.205 — 2026-09-28
- **POS · Abastecimiento (#279 A2):** cada vendedor tiene su **carrito activo privado** (empresa + sucursal + usuario + sesión); al suspender, el **borrador guarda quién lo creó** y se puede **retomar** quedando registrado. Ya no se mezclan ventas entre vendedores.
- **Vender en tránsito (#279 A4):** se puede **apartar una unidad que viaja** para una venta futura (queda **bloqueada para otras ventas**); al llegar, el **IMEI se vincula solo** y avisa en la bandeja.
- **Sucursal efectiva (#286):** un **vendedor sin sucursal asignada** opera en su **sucursal efectiva** (última usada → primera creada): catálogo del POS, unidades y venta dejan de quedar vacíos, sin filtrar stock de otras sucursales.

## v1.0.204 — 2026-09-28
- **Productos y Unidades (#287):** un mismo objeto en **dos vistas** con un **switch Productos ⇄ Unidades** en la misma barra y el **contexto viajando** (búsqueda y producto) al cambiar: desde la ficha del producto se ven **sus unidades** y desde la unidad se **vuelve al producto**. Unidades se puede **acotar por producto** con un chip de contexto; el **catálogo del POS** muestra «**N unidades con IMEI**» por producto con su selector. Sin fusionar datos ni perder nada de cada vista.

## v1.0.203 — 2026-09-28
- **Avatar (#284):** la sesión **precarga la foto al entrar** y **limpia la caché al cerrar sesión** (equipos compartidos); una **revalidación fallida ya no borra** la foto cacheada y la segunda carga se pinta **sin red** desde la caché.
- **POS/Inventario (#286):** el POS **vuelve a mostrar las unidades**: se corrigió el **filtro de sucursal** del selector de IMEI, «**Equipos por estado**» ya no queda vacío en silencio y los **errores crudos** se reemplazan por mensajes accionables (permiso, sucursal o sin unidades).

## v1.0.202 — 2026-09-28
- **Avatar (#284):** la foto de perfil se guarda en **caché persistente por usuario** y **se pinta al instante** en las siguientes entradas (sin flash de iniciales); sigue **revalidando** con ETag y, al cambiarla o quitarla, nunca se ve la anterior.
- **Inventario (#285):** la tabla de **Unidades queda en una sola línea**: **Producto · IMEI · Verificación · Ubicación · Estado · Costo · Acciones**; «Verificado» pasa a **Verificación** con fecha (ej. «OK VPC · 01/09/2026») y el IMEI sale del bloque Producto. Sin scroll en 1280+.
- **POS (#283):** al **+ Agregar pago ya no viene una cuenta predeterminada** (se elige a propósito); al elegirla, **el selector se colapsa** y queda solo la cápsula (cambiar = borrar la fila y agregar otra); la lista **ya no se superpone** a los ítems del bloque.

## v1.0.201 — 2026-09-28
- **POS (#281):** los **contenedores de la venta** se distinguen de un vistazo con **identidad de color suave** —Cliente (info), Productos (marca), Productos de esta venta (ok), Pagos (reserved) y los tiles Total/Pagado/Pendiente—, usando **tokens existentes** y consistente en claro, oscuro y **alto contraste**. Sin cambios de lógica ni de datos.
- **Evidencia:** capturas antes/después en los 3 temas (`docs/qa/281-contenedores/`) con **medición AA: 0 bajos** en los bloques.

## v1.0.200 — 2026-09-27
- **Login y demo (#282):** **/login y /demo comparten la misma cáscara** (panel, encabezado/volver, tipografía, toggle de tema y pie), con la columna de marca de la demo; y **correo y contraseña quedan pareados** (mismo alto, radio y padding) en login y en «crear cuenta». Sin cambios de lógica.
- **Evidencia:** capturas **antes/después** de /login y /demo en claro/oscuro/móvil, con verificación de SHA-256 por dupla (si «antes» y «después» coinciden, el script falla y explica cómo rehacerlas).

## v1.0.199 — 2026-09-27
- **Impresión (#17):** el **manifest del instalador** publica el **enlace real** detrás del proxy (antes entregaba `https://0.0.0.0:3000` y comandos rotos); el diagnóstico de la ficha ofrece el **escape por USB** cuando la red local no da permiso; y la guía suma **«actualizar un agente viejo»** con un one-liner sin clonar el repo, conservando el token y con checklist para `red_cambiada`.

## v1.0.198 — 2026-09-27
- **POS (#280):** **gift cards reales**: emisión con **código** (se muestra una sola vez), consulta de **saldo**, **canje como medio de pago** (parcial o total) en el cobro y en cobros posteriores, **historial por tarjeta**, anulación de gerencia y auditoría; el corte por tipo muestra «Gift card». En la demo funciona igual.
- **Notificaciones (#279 A1 · fase 2):** **avisos del navegador** con **preferencias por dispositivo** (estados honestos y **horario silencioso** 22→07), cuatro **eventos espejo de la bandeja** (mención, cotización aprobada, incidencia y pedido listo) con dedupe y poda de endpoints muertos, y **métricas** de enviados/silenciados.
- **Cotizaciones (#279 A3):** el **portal del cliente** muestra el presupuesto **aprobado con su código** y el **pedido generado**.

## v1.0.197 — 2026-09-27
- **Cotizaciones (#279 A3):** el **presupuesto se aprueba con código** (OTP por correo o WhatsApp) desde la página pública, con **versión congelada**, evidencia/firma opcional y **pedido generado** al aprobar.
- **Abastecimiento (#279 A5):** cuando **se agota una variante**, el vendedor puede **proponer alternativas** y el cliente **decide con un código**; la necesidad se libera con la decisión.
- **Avisos (#280):** el **vendedor recibe un aviso** cuando cambia el **stock comprometido** de lo que tiene por vender o entregar.
- **Notificaciones (#279 A1):** andamiaje de **Web Push** (VAPID, suscripciones y service worker) listo para activar los avisos del navegador.
- **Diseño (#279 A3/A5):** previews de las dos experiencias nuevas, con capturas en claro/oscuro/móvil.

## v1.0.196 — 2026-09-27
- **POS/Ventas (#148 §9):** los **montos pasan a bigint**: los topes reales de **Gs. 10.000 millones** (general) y **Gs. 99.000 millones** (ventas) ya se pueden cargar, guardar y reportar sin el techo viejo de 32 bits.
- **Autorizaciones (#278 · #256):** la pantalla estrena la **barra compacta** (identidad, pendientes como contexto y acciones juntas), sin encabezado duplicado.

## v1.0.195 — 2026-09-27
- **Compras/Abastecimiento (#278 · #250 §11):** «**Lista de compra**» desde **Compras del Centro** con vista previa del papel real, **impresión 80 mm, PDF e imagen**; la compra muestra por línea **prioridad, origen, promesa y reposición libre**.
- **Inventario (#250 F4):** la ficha de la unidad muestra la **cadena del serial** (necesidad → compra → lote → stock), con aviso honesto si no hay cadena.
- **Composición compacta (#256):** **Precios, Celulares, Comparador** y el **pipeline Trade-In del dueño** pasan a la barra compacta, sin títulos duplicados.
- **POS (#148 §20):** el **enlace público del borrador** avisa «Sin stock en este momento» si no alcanza, con captura de evidencia.

## v1.0.194 — 2026-09-27
- **POS (#275):** al confirmar la venta (**completa, parcial o a crédito**) la app **va sola al detalle del pedido**, con la animación de confirmación y el número; desde el detalle se **vuelve al POS** con el carrito vacío. También en la **demo**.
- **Compras/Inventario (#259):** el **buscador de proveedores** de la recepción mantiene los **últimos usados visibles** al reabrir y filtra por **abreviatura o nombre**.

## v1.0.193 — 2026-09-27
- **Calidad:** cierre del **dominio Clientes (#187)** en producción v1.0.192: **22/22 marcadores** con capturas (clientes, ficha, portal y móvil).
- **Calidad:** auditoría de cierre de **#256 (secundarias)**: **6/7 con barra compacta** en producción más el cotizador Trade-In; **faltantes auditados y derivados** (abastecimiento → Inventario).
- **Calidad:** **CI (#245)** con **racha 2/3** corridas completas verdes; #271 reverificada post-deploy.

## v1.0.192 — 2026-09-27
- **Calidad:** verificación **post-deploy de la v1.0.191** en producción: POS/carrito y pagos, cliente ocasional, cotizaciones, plantilla del ticket de prueba y foto de perfil (**17 muestras, ninguna foto vieja**), con capturas en claro/oscuro/móvil.
- **Calidad:** los recorridos de **Clientes (#260/#273)** y **Plataforma (#271)** quedan documentados con sus enlaces de cierre; el hallazgo de **#275** (al confirmar no navega al detalle) queda registrado para el próximo ciclo.

## v1.0.191 — 2026-09-27
- **Cotizaciones (#260):** buscá una ficha existente o **creá al cliente desde la cotización** con el buscador del POS; también podés seguir con **Consumidor final**.
- **Pedidos (#149/#273):** **cliente ocasional**: se puede vender sin ficha y después **asignar, cambiar o quitar** el cliente del pedido en un clic, con **cronología** y auditoría.
- **POS (#262/#263/#272/#274):** al agregar un pago viene **preseleccionada la última cuenta usada** (o la primera activa) y el selector de cuentas es estable con listas largas; el **saldo pendiente sale del bloque de pago** y vive en los totales; la venta sin cliente explica los **motivos del bloqueo**.
- **Impresión (#276/#277):** el **historial de transporte** dice qué se pidió, qué se ejecutó (con respaldo y motivo) y la **conexión física real**, con **«Reintentar TCP»**; el **ticket de prueba sale corto por defecto** y su **plantilla** (tipo, ancho, corte, copias y fecha) se **guarda por impresora**. Certificados e impresos del lote salen en **PDF real**.
- **Avatar (#271):** al recargar el bloqueo o cambiar/quitar la foto **nunca se ve la anterior**, y la nueva se refleja en **toda la app**.
- **Abastecimiento (#250 · F5):** **recomponer un lote parcial sin duplicar** y **compras compactas** con líneas libres; la compra del Centro suma **productos y adjuntos** en grillas densas.
- **Composición compacta (#256):** ahora también en **Productos, Pedidos, Inventario, Servicio y garantías, secundarias y Finanzas** (Caja y Comisiones en grillas densas).
- **Componentes (#241/#277):** biblioteca **v0.49.0** (ticket de prueba y objetos compartidos).
- **Calidad (#245):** suite completa estable en **3 shards** (arranque en modo producción, guardia de CI y specs al día con títulos y offline).

## v1.0.190 — 2026-09-27
- **Clientes (#268):** la unificación suma **aviso al crear** un posible duplicado, **unificar desde la lista** (elegís las dos fichas) y la **cronología** del cliente unificado.
- **POS y Clientes (#256 · #262/#264/#265):** **composición compacta** de ambas pantallas, **selector de cuenta de cobro** que colapsa el buscador al elegir y **papelera del pago** dentro de su bloque.
- **Shell (#266):** iteración del header (**candado** + **chip a Mi perfil**) con capturas en claro/oscuro/móvil.
- **Abastecimiento (#250 · F3/F4):** **IMEI diferido del lote** en el panel de preparación, **etiquetas** de la preparación y **reimpresión del manifiesto** en la recepción.
- **Finanzas (#250 · F6):** cierre de la **deuda de repuestos del taller** en «por pagar» y pago desde Caja.
- **Componentes (#241):** biblioteca **v0.46.0** y auditoría de duplicaciones actualizada.
- **Calidad:** specs del header alineados al chip nuevo (`shell-perfil`) y biblioteca actualizada.

## v1.0.189 — 2026-09-26
- **Clientes (#268):** **unificar duplicados** con **vista previa** del resultado y aviso al crear un cliente parecido (evita repetidos).
- **POS (#264/#265):** el **popup de eliminar producto** ya no se superpone y la **papelera del medio de pago** vive dentro de su bloque, con más espacio.
- **Shell (#266):** el header estrena **candado** para bloquear al instante; el **chip de usuario** (foto + nombre) abre **Mi perfil** y se retiraron los íconos de cambiar persona y recargar.
- **Compras (#259):** **buscador de proveedores** por abreviatura o nombre, con **últimos usados**.
- **Cotizaciones (#261):** envío por **WhatsApp con el PDF** desde la lista.
- **Abastecimiento (#250 · F3/F4):** **IMEI diferido del lote** en el panel de preparación (escaneo de a uno y pegado), **etiquetas de la preparación** (tira completa o unidad) y **reimpresión del manifiesto** desde la recepción.
- **Finanzas (#250 · F6):** la **deuda de repuestos del taller** entra en «por pagar» y se paga desde **Caja**; **cierre F6** verificado post-deploy.

## v1.0.188 — 2026-09-26
- **POS (#263):** los botones de la **guía de venta** («Elegir unidad» / «Sobre pedido») llegan al **mínimo táctil de 44 px** en mobile.
- **Calidad:** el cierre de la demo usa un **accesorio** (stock simple) para la venta de prueba, acorde a la guía del IMEI.

## v1.0.187 — 2026-09-26
- **Cotizaciones (#261):** se pueden **enviar por WhatsApp o correo** desde la lista, con **correo profesional** (y **PDF para compartir**) y su **cronología** de envíos.
- **POS (#257/#263):** el **catálogo se refresca al volver al POS** (lo cargado en Inventario aparece **sin recargar**) y la venta **guía la elección del IMEI** dentro del flujo, validando antes de enviar.
- **Configuración (#267):** el menú interno se puede **colapsar a solo íconos** (con tooltips) y la preferencia **se recuerda por dispositivo**.
- **Perfil:** el **recortador de foto** abre con la foto entera y el zoom lo decide la persona; en mobile, «Cargar más clientes» llega a 44 px.
- **Abastecimiento (#250):** **cierre de costos** de la compra (cuenta a pagar con el monto real), **etiquetas de la preparación**, **incidencias con foto** sobre la unidad escaneada y **manifiesto** del lote (biblioteca **v0.40.1**).
- **Demo/QA:** verificaciones de la **demo completa (#213)** y del **dominio clientes (#187)** con capturas.

## v1.0.186 — 2026-09-26
- **Correos (#255 · pedido de Dario):** nuevo **`npm run emails:prueba`**: arma los **10 correos transaccionales** con datos ficticios y **los envía** a la casilla que indiques si el transporte está configurado; si no, deja los **HTML locales** para revisarlos en el navegador. Incluye **pruebas automáticas** de los 10 correos, sus argumentos y la vista previa.

## v1.0.185 — 2026-09-26
- **Abastecimiento F6 (#250/#254):** nuevo **panel de métricas** del abastecimiento: desempeño por **proveedor**, **tiempos del CDE** y **atrasos** del tránsito, con sus capturas en claro/oscuro.
- **Calidad:** el control de preparación de compra quedó con **margen para entornos lentos** (el aviso del pegado de IMEI ya no falla por tiempo en CI).

## v1.0.184 — 2026-09-26
- **Correos (#255):** **rediseño de los 10 correos transaccionales** (bienvenida, invitación de equipo, recuperación de contraseña, verificación, comprobante, informe de dispositivo, recordatorio de pago, pago vencido, estado de garantía y reserva por vencer): misma identidad que el shell y **enlace de respaldo siempre visible**.
- **Abastecimiento (#250):** **recibir todo el lote de una vez** (frena y avisa si falta algún IMEI, con acceso a prepararlos) y **comprobante de recepción** imprimible.
- **Demo (#213/#187):** **cierre visual** de la demo con capturas en **claro, oscuro y móvil**.
- **POS (#148):** cierre con **checklist por sección** y verificación vigente.

## v1.0.183 — 2026-09-26
- **Abastecimiento F2/F3/F5 (#250):** **compra parcial** (la necesidad conserva lo que falta), **líneas adicionales y reposición libre**, **preparación de compra con escaneo** (valida Luhn, rechaza duplicados y acepta pegado múltiple) y **recepción móvil**.
- **Abastecimiento (#254):** **costo real por proveedor** y **puntualidad del tránsito CDE→ASU**.
- **Impresión (#250 §11):** **etiquetas individuales** de unidad o paquete para reimprimir; impresos F4 con **QR y PNG**.
- **Demo (#213):** el historial de pedidos suma **pagos divididos con medios variados** y **autorizaciones completas**.
- **Diseño (#241):** verificación visual **post-F4** en producción.

## v1.0.182 — 2026-09-26
- **Abastecimiento (#250):** los **mínimos se revisan en cada baja de stock** (no solo al vender) y la demanda se agrupa **por origen**; el panel **«Por comprar»** consume los datos nuevos con **contadores en las pestañas**.
- **Abastecimiento (#254):** la **prioridad** de la demanda ahora pesa la **venta cobrada** y el **margen**.
- **Impresión (#250 §11):** **manifiesto del lote** y etiquetas **«N de M»**.
- **Calidad:** el aviso del portal por vencer usa **reloj fijo** en los tests (no depende del día), se retiró un verificador F1 superseded y quedó la QA final del POS con v2 por defecto.

## v1.0.181 — 2026-09-26
- **Abastecimiento (#254):** al registrar una compra se elige **contado o crédito con vencimiento** y, con el costo cargado, la compra **genera su cuenta a pagar al proveedor** en Finanzas (una compra al contado no engorda el «por pagar»).
- **Abastecimiento (#254):** re-verificado el **costo por línea en la moneda de la compra** con su total derivado.
- **Calidad:** QA de finanzas en producción (caja, conciliación y márgenes) y limpieza de un helper de prioridad que quedó sin uso.

## v1.0.180 — 2026-09-26
- **Abastecimiento (#250/#254):** el panel **«Por comprar»** suma **pestañas por estado**, **contadores** y **prioridad/fecha**; la **consolidación por centro** (CDE · USA · local) no mezcla orígenes y se puede **asignar en bloque**.
- **Abastecimiento (#254):** **costo por línea en la moneda de la compra** con total derivado.
- **Abastecimiento (#250 §11):** **lista de compra imprimible** desde el panel.
- **Impresión (#97/#240):** los **tipos de etiquetas se nombran solos** en Formatos; etiquetas de góndola y hoja de estación con ejemplos y QA.
- **Shell (#241):** **F4 aprobado por Dario y activado** (v2 por defecto) con toggle visible, verificado en producción.
- **Componentes:** objetos F1 alineados al contrato de inventario y adaptadores con la UI en la biblioteca (**v0.35.0**).

## v1.0.179 — 2026-09-26
- **Abastecimiento · Fase 1 (#250/#254):** el **Centro de compra «Por comprar»** ya funciona: las **ventas sin stock**, las **reservas faltantes** y los productos **bajo mínimo** generan necesidades, que se pueden **asignar, priorizar y cerrar** con **costo y margen estimados**.
- **Abastecimiento (#254):** cada necesidad conserva **pedido, línea y cliente** (el nombre solo para quien gestiona clientes) y queda **auditada**; el panel **«Por comprar»** llega también al **móvil** con carga manual.
- **Shell (#241):** el **switch del rediseño v2** se controla por configuración (sigue activado) con **opt-out visible** por dispositivo.
- **Calidad:** recorridos de producción post-.178 en inventario/tránsito, finanzas, POS e impresión, con capturas.

## v1.0.178 — 2026-09-26
- **Mobile (#249):** en la línea del carrito del POS, la **papelera** y el **botón de detalle** quedan con **área táctil exacta de 44 px** (el control automático de mobile vuelve a estar en verde).

## v1.0.177 — 2026-09-26
- **POS (#148/#187):** las **ventas y pedidos del día se cuentan por orden**, no por unidad: los totales de portada y caja vuelven a coincidir con las operaciones reales.
- **Impresión (#240):** **hojas por estación** del taller y **certificados en serie**: se imprimen varios equipos de una sola vez.
- **Demo (#219):** el equipo demo tiene **fotos de perfil ficticias** y datos consistentes en todas las pantallas.
- **Mobile (#249/#245):** las acciones de las **listas de precios** llegan al mínimo táctil de 44 px (cierra el barrido de controles chicos).
- **Componentes:** el **kit de interfaz sale de la biblioteca** (v0.32.0): las piezas compartidas se mantienen en un solo lugar.
- **Diseño (#241):** paquete de **activación de F4** con checklist y capturas finales por dominio.

## v1.0.176 — 2026-09-26
- **Calidad (#148 · #17/#96):** verificaciones en **producción** de finanzas (caja, conciliación y márgenes) e impresión (etiquetas, certificado y `/prueba`), con capturas y **checklist imprimible** del acompañamiento.
- **Diseño (#241):** el interruptor del **rediseño v2** pasa a **configuración por entorno** (sigue activado por defecto y se puede apagar para toda la flota sin tocar cada dispositivo); contraste **AA** cerrado y verificado en local y producción.
- **Componentes (#241):** **10 objetos compartidos más** (campos de correo/teléfono, chips de estado, teclado numérico, barra de lote, pestañas de período, etc.) salen ahora de la **biblioteca** (v0.31.0): se mantienen solos y se ven igual en todas las pantallas.

## v1.0.175 — 2026-09-25
- **Mobile (#249):** los botones **Editar / Desactivar** de Organización → Tiendas y sucursales llegan al **mínimo táctil de 44 px** (control automático de mobile en verde).

## v1.0.174 — 2026-09-25
- **Cuenta del cliente (#240):** el **pedido en detalle** dentro de la cuenta: productos, pagos, entrega y seguimiento en un solo lugar.
- **POS (#187):** el **retiro en tienda** ya no cobra el envío aunque quede un monto pendiente.
- **Caja (#148):** la **diferencia del cierre** ya no anticipa un número cuando todavía no hay arqueo.
- **Mobile (#249):** cerrados los últimos controles por debajo de **44 px** (finanzas, sistema y cuenta) y el **control automático** ahora exige cero targets chicos en mobile.
- **Iconos (#241):** un **set único desde la biblioteca** (v0.30.0) con guía de adopción: los íconos nuevos no se reimplementan.
- **Impresión (#96):** la **prueba física** de la impresora queda acompañada por la página `/prueba` y su modal, verificada en producción.

## v1.0.173 — 2026-09-25
- **Configuración (#253):** la sección se ordena en **siete grupos con navegación propia por iconos** — Mi cuenta · Organización · Equipo y acceso · Comercial · Seguridad y auditoría · Dispositivos · Sistema — sin duplicaciones ni pantallas repetidas.
- **Mi cuenta (#253):** tu **perfil** (nombre, correo y foto), las **preferencias del dispositivo** y tus **sesiones** en una sola pantalla, para todos los roles, entrando desde tu avatar.
- **Organización (#253):** **Tiendas y sucursales unificadas** con archivado en un solo lugar.
- **Equipo y acceso (#253):** **integrantes, metas y comisiones** juntos; **Comercial** reúne seguro, límites, fidelización/mora y las **listas de precios** (una sola pantalla de precios); **Dispositivos** separa impresoras y pruebas del **estado del sistema**.
- **Inventario (#240):** la **ficha del equipo** muestra las **reparaciones del taller** y su costo se suma al **costo real de la unidad**, con la **cronología del serial** y búsqueda en el taller por el IMEI escaneado.
- **Demo/Mobile (#249):** la **demo** entra a la verificación **responsive** y el botón «Cómo funciona» llega a 44 px.

## v1.0.172 — 2026-09-25
- **Velocidad (#247):** el **POS se carga recién cuando lo abrís** y la **búsqueda global baja al abrirla**: el panel arranca más liviano y las pantallas aparecen antes.
- **Velocidad (#247):** con el equipo ocioso se **adelantan las secciones más usadas** en segundo plano (con datos móviles restringidos no se adelanta nada).
- **Calidad (#247/#248):** medición **antes/después** de arranque y navegación, evidencia en producción y verificación del **redireccionamiento al login** desde la raíz.

## v1.0.171 — 2026-09-25
- **Configuración (#251):** la pantalla se ordena en **siete secciones** (Mi cuenta, Organización, Equipo y acceso, Comercial, Seguridad y auditoría, Dispositivos, Sistema) **sin duplicados**; las direcciones viejas redirigen a su sección nueva.
- **Ayuda (#251):** nueva pantalla de **comandos y atajos** con su ubicación, notas para **Mac** y acceso a soporte; se abre desde la Ayuda y desde el menú de tres puntos.
- **Finanzas (#148/#171):** **Ganadores por margen real** del período: el ranking sale del margen, no de la facturación.
- **POS (#148 §9):** un **monto por encima del tope de venta** bloquea el guardado y explica qué precio revisar.
- **Impresión (#250 §11 / #240/#220):** **etiqueta del lote** imprimible (80 mm y ESC/POS) y **comprobante de compra como imagen** para compartir.

## v1.0.170 — 2026-09-25
- **Menú (#251):** nuevo menú principal por flujo de trabajo: **Inicio · Vender · Clientes · Inventario · Operación · Finanzas · Análisis · Configuración**. «Taller» es **una sola sección** con pestañas y **Promociones** y **Precios** viven dentro de Vender e Inventario; se suman **Tablero de operaciones**, **Lista por modelo** y **Comparador**.
- **Inventario (#218):** los **traslados** muestran el **ETA del lote** y quién **despachó** y **recibió** cada envío.
- **Clientes (#240):** el cliente sigue el **estado de su entrega** desde la vitrina de su cuenta.
- **Mobile (#249):** segunda vuelta de la auditoría responsive: los botones y acciones llegan al **mínimo táctil de 44 px** (menú de tres puntos incluido) y el **portal público** entra en la auditoría.
- **Componentes (#241):** el **buscador global** usa la **paleta de comandos** de la biblioteca compartida (**v0.27.0**) con el tema v2 más profundo.

## v1.0.169 — 2026-09-25
- **Clientes (#240):** **«Tus cotizaciones»** en la cuenta del cliente (con su estado y detalle).
- **Configuración (#251):** **Dispositivos** y **Sistema** quedan separados y **Documentación** pasa a la **Ayuda** del shell; los grupos tienen guía por rol.
- **Ayuda y plataforma (#97 #168 #241):** los **QR de producto (`/producto/<sku>`) y de prueba (`/prueba`)** ya abren su ficha, la **Ayuda** enlaza al **estado de los servicios**, el shell muestra el **modo offline del POS** (y abre la cola) y **Preferencias** suma **«Volver al diseño anterior»** (por dispositivo y reversible).
- **Diseño (#241):** **mapa de la app** y de Configuración, **cheat-sheet visual de atajos** para la Ayuda y limpieza de mocks del rediseño.
- **Impresión (#240 #220 #250 §11):** **compartir documentos imprimibles como imagen** y **comprobante de recepción** imprimible del abastecimiento.
- **Componentes (#241):** se retiró el bloque local v2 del shell — todo vive en la biblioteca (**v0.26.0**).

## v1.0.168 — 2026-09-25
- **Tema (#241):** **profundidad del tema v0.25.0** aplicada al **shell, el panel y el carrito** (superficies y contraste más parejos, con capturas antes/después).
- **Calidad:** documentado el cierre de la **racha de 3 corridas verdes consecutivas** con la evidencia local.

## v1.0.167 — 2026-09-25
- **Cobro del POS (#148 §5/§11):** la **cápsula de la cuenta** muestra sus datos y el **saldo pendiente**; el **botón del cobro se ordena por estado** (primero lo que falta) con resumen sólido; el **prefijo del monto** (Gs/USD) ya no se come el ancho del número.
- **Taller (#250):** el **stock del taller** lleva **tenencia y pago** de repuestos, **aparte del stock vendible** (no se mezcla con lo que se puede vender).
- **QA:** e2e, capturas antes/después y documentación del cobro.

## v1.0.166 — 2026-09-25
- **POS (#148 §11):** la **venta sin stock/sin IMEI** queda marcada **«sobre pedido»** con su **guía inline**, traza y kardex por línea; el **carrito dinámico** suma **estados por fila y bloque**, acentos y micro-animaciones (#241).
- **Buscador dependiente (#250):** **modelo → capacidad → color** en **Stock y Compras**, y **recepción de equipos y repuestos** con el mismo buscador.
- **Inventario (#247):** la lista **pinta con una sola consulta** y el resto se **hidrata diferido** (carga más rápida).
- **Finanzas (#250):** **cuenta a pagar al proveedor** por repuestos, con condición y consumo.
- **Configuración (#245):** el **número inicial** se completa antes de guardar y el guardado se reintenta.
- **Componentes:** lotes **30 y 31** de la biblioteca (**v0.24.0 / v0.25.0**): buscador dependiente de dispositivos y profundidad del tema.

## v1.0.165 — 2026-09-24
- **Configuración (#234):** el **guardado es transversal** — seguro, límites y demás grupos guardan **con Enter**, muestran **estado por grupo** y piden **reautenticación en el lugar** cuando corresponde; anchos de datos alineados.
- **Ficha y tile del equipo (#241):** **grado oficial**, **checklist persistido** y **locks reales** con su fuente, ahora también en el **tile del listado**; el **encabezado de la tabla** alinea con las celdas y titula todas las columnas.
- **POS (#148):** el **selector de IMEI** usa los recursos con **rama demo** (la reserva de IMEI de la demo queda cubierta) y el QA v2 del carrito/cobro quedó endurecido con esperas deterministas.
- **Estabilidad:** doble escape corregido en el testMatch (spec que corría en el vacío) y shards al día (**407 tests**).

## v1.0.164 — 2026-09-24
- **Servicio y garantías (#215):** **tablero por etapas** del taller con contadores, avance por orden y contraste AA.
- **Ficha y tile del equipo (#241):** muestran el **grado oficial**, el **checklist persistido** y los **locks reales** (iCloud/MDM/ESN) con su fuente.
- **Configuración (#241):** **un logo por modo** (claro/oscuro) con confirmación y **vista previa fiel**; QA del lote F (Equipo y Roles).
- **POS (#148):** el **selector de IMEI** usa los recursos de la **rama demo** (reservas de demo cubiertas) y el QA v2 del carrito/cobro quedó endurecido con esperas deterministas.
- **Taller (#241):** el **modo taller** estrena los objetos compartidos y la **vista previa del rollo**.
- **Estabilidad (#245):** esperas deterministas y shards al día (**391 tests** en la suite).

## v1.0.163 — 2026-09-24
- **Finanzas (#234):** el **RUC** se carga con el campo compartido (`RucField`) en la **empresa privada**, los **titulares** y las **cuentas** — mismo extractor y validación que el resto de la app.
- **Impresos (#241 lote H):** verificación post-deploy y contrato del **comprobante de remito** con el lenguaje v2.
- **Componentes:** lotes **28 y 29** a la biblioteca (**v0.23.0**) — objetos para taller/rack, servicio y garantías.

## v1.0.162 — 2026-09-24
- **Ficha del equipo (#240):** muestra el **grado oficial**, el **checklist persistido** y los **locks reales** del dispositivo en un solo lugar.
- **Tablero operativo (#241 paso 3):** estrena los **patrones v2** y lee los **locks reales**; el **taller alterna** entre vista y acciones.
- **Finanzas (#241 lote D):** **Cuentas** con tiles y números estilo consola.
- **Clientes (#241 lote B):** tokens v2 aplicados a la lista, el popup y el detalle.
- **Impresos (#241 lote H):** los documentos impresos (remitos, etiquetas y comprobantes) adoptan el lenguaje v2.
- **Estabilidad (#245):** táctil de inventario estabilizado (lote que alterna la selección y abre la ficha por el ícono de categoría) y guardián de specs al día.
- **Componentes:** **lote 28** — objetos para los lotes A/C/E/F/G del rediseño (biblioteca **v0.22.0**).

## v1.0.161 — 2026-09-24
- **Estabilidad de la suite (sin cambios de producto):** se corrigieron tres causas raíz de rojos de CI — la **cuenta USD del POS** se crea antes de que el POS hidrate sus listas, la **ficha de inventario** se abre clickeando la fila (el texto interno podía quedar inestable) y el **listado de specs** no depende del seed del arnés. Mismo producto que la v1.0.160 (v2 por defecto).

## v1.0.160 — 2026-09-24
- **Nuevo look por defecto (#241):** el **lenguaje visual v2 (device ops)** queda **activo por defecto** en toda la app —paleta global desde la biblioteca, shell con más densidad— con accesibilidad AA y opción de volver al tema anterior desde Configuración.
- **POS (#241 paso 5):** el **cobro completo y los modales de venta** ya usan el v2, con contraste AA en claro y oscuro.
- **Abastecimiento (#250 F6 y §11):** **automatización de reposición**, métricas del centro y **AEX**; contrato e **impresiones** del abastecimiento (etiquetas y comprobantes).
- **Caja (#83):** los **KPI de Caja se calculan sobre todo el historial** (ya no solo el período visible).
- **Clientes (#240):** **«Tus pagos»** en la cuenta del cliente (historial de pagos con su estado).
- **Componentes:** **lote 27** — tokens v2 globales (**biblioteca v0.21.0**) y migración coordinada.

## v1.0.159 — 2026-09-24
- **Abastecimiento (#250):** **Fase 5** — la **recepción del envío** da de alta las unidades en **stock** del destino (cierra el ciclo compra → lote → tránsito → góndola).
- **Créditos (#83):** la lista se corta en 200 filas pero los **totales incluyen a todos los deudores** (ya no subestiman la cartera).
- **Clientes (#240):** **«Tus reservas»** en la cuenta del cliente (qué está apartado, con fecha y sucursal).
- **Páginas públicas (#241):** el **pedido público y la landing** usan el lenguaje v2, con el paquete de aprobación **F4** y capturas.
- **POS (#249 #241):** los **modales de venta** quedan medidos con el flag v2 y guarda táctil.
- **Calidad (#245):** se recuperaron **5 specs que corrían en el vacío** por patrones mal escapados (+17 tests reales en el gate) y se documentó el cierre de la racha.
- **Componentes:** **lote 26** (recepción e incidencias) a la biblioteca (v0.20.0).

## v1.0.158 — 2026-09-24
- **Abastecimiento (#250):** el **QR del manifiesto** de un lote abre la **página pública del envío** (sin sesión: código, origen/destino, método, unidades e IMEI; **sin costos, proveedor ni cliente**), con rate limit.

## v1.0.157 — 2026-09-24
- **POS (#148 #249):** el **pie del carrito** muestra **pagado y pendiente**; en la demo el **catálogo completa el SKU** para que el **escáner** encuentre todo.
- **Abastecimiento (#250):** **Fase 4** — **lotes, tránsito y manifiesto con QR** para seguir la mercadería desde la compra hasta la góndola.
- **Caja y auditoría (#148 #244):** el **día operativo usa UTC-3** (se eliminó el último resto de -04), así los cortes coinciden con la operación.
- **Clientes (#240):** **«Tus beneficios»** en la cuenta del cliente (programa de recompra y ventajas).
- **Finanzas (#241):** **tiles de finanzas** y el contador **«x de y»** en la conciliación con el lenguaje v2.
- **Componentes:** **lote 25** (envíos/recepción y banner) a la biblioteca, con QA ampliado.

## v1.0.156 — 2026-09-24
- **Estabilidad del pipeline:** se cierra la erradicación de tests intermitentes con **3 corridas de integración continua verdes consecutivas** y un **verificador de racha**; **0 tests en cuarentena**. No hay cambios visibles para el usuario (mismo producto que la v1.0.155).

## v1.0.155 — 2026-09-24
- **POS (#148 #249):** el **split** muestra el **estado por bloque** de cada parte y suma **«marcar como no pagado»**; el carrito y el cobro tienen **targets táctiles de 44 px** en mobile, y el **barrido responsive** de la suite entra al gate.
- **Abastecimiento (#250):** **Fase 2 y 3** — compra rápida con **IMEI** y stock adicional, y preparación de la compra desde el centro de abastecimiento.
- **Clientes (#240):** **avisos internos** del informe y de los mensajes sin ver en la ficha del cliente.
- **Clientes (#241):** **resumen v2** en la lista y el stepper de entrega expone `aria-current` (accesible), con capturas por tema.
- **Rendimiento (#247):** verificación en producción de las cargas más rápidas, con la **versión medida** registrada y guarda del **día paraguayo**.
- **Componentes (#211):** **lote 24** (abastecimiento y entrega) a la biblioteca (v0.18.0) y QA de identidad.

## v1.0.154 — 2026-09-24
- **Comisiones (#83 #148):** la **liquidación arranca donde terminó el último corte** (no se pisan ni se repiten períodos) y el comprobante queda al día.
- **Clientes (#240):** **mensajes de la tienda al cliente** con visto/no visto, en la cuenta y el portal.
- **Pedidos (#241):** **resumen y stepper de entrega v2** en el detalle del pedido (detrás del flag), con capturas por tema.
- **Verificaciones post-deploy (v1.0.153):** impresión (informe, certificado y constancia) e identidad (#211) con su lote 23 de la biblioteca.

## v1.0.153 — 2026-09-23
- **Informe del equipo (#240):** la página pública abre con el **certificado compartido** (checklist, controles y grado) y se sumó la **constancia de preparación** imprimible en 80 mm y A4.
- **Abastecimiento (#250):** primera fase de **necesidades de compra** con su API «Por comprar» (base para el centro de abastecimiento).
- **Mobile / táctil (#249):** **targets de 44 px** en Inventario y la biblioteca, checklist usable en la ficha, correcciones responsive en Clientes y Finanzas (H2/H3) y gate propio de Clientes.
- **Velocidad (#247):** **arranque instantáneo** y **rutas diferidas** (chunks del panel, finanzas y sync) con evidencia antes/después.
- **Diseño v2 (#241 #211):** **tiles de equipo** en Inventario y la **identidad del usuario unificada** (`PersonaChip`) también en el pie, presencia, bloqueo y pedidos.
- **POS (#148):** los **borradores de la demo** se retoman y se descartan.
- **Componentes:** lotes 20 y 21 a la biblioteca (identidad única y alto táctil de 44 px).

## v1.0.152 — 2026-09-23
- **Estabilidad interna:** la reserva de una unidad desde su ficha queda robusta en la suite automática (mismo cuidado que recepción de traslados y etiquetas), sin cambios visibles para el usuario.

## v1.0.151 — 2026-09-23
- **POS (#243):** la **papelera de cada línea** del carrito queda siempre visible, con confirmación antes de borrar.
- **Informe del equipo (#240):** el informe público suma los **controles del dispositivo** (bloqueos de iCloud/MDM/ESN/OEM) junto al checklist de inspección.
- **Inventario (#246 #239):** la tabla de unidades usa **una sola fila** por equipo (nombre + IMEI) y se quitó la columna de variante duplicada; el bloque de códigos de la ficha reserva su espacio.
- **Clientes (#240):** la **cuenta del cliente** muestra **avisos accionables** (pagos, entregas y garantías por resolver).
- **Configuración (#241):** **tiles de rol y de equipo** con el lenguaje v2 (detrás del flag).
- **Acceso (#248):** sin sesión, la **raíz y las rutas protegidas van a /login** (ya no caen en la demo).
- **CI:** la reimpresión de etiqueta reintenta hasta confirmar el trabajo del agente.

## v1.0.150 — 2026-09-23
- **POS (#243):** la **papelera de cada línea** queda siempre visible, con confirmación antes de borrar (menos toques para corregir el carrito).
- **Finanzas (#148 #122):** las ventas con **costo pendiente** ya no suman ganancia hasta completarlo (reportes y Análisis coherentes con la caja).
- **Clientes (#240):** la **cuenta del cliente sigue la entrega paso a paso** (recepción, preparación, en camino y entrega).
- **Compras (#241):** resumen y **avance de recepción** con el lenguaje v2 (detrás del flag), con capturas por tema.
- **Impresión/CI:** la **reimpresión de etiqueta** reintenta hasta confirmar el trabajo del agente en la suite automática.
- **Componentes:** **lote 20** de objetos de campo y detalle sumado a la biblioteca (v0.15.0).

## v1.0.149 — 2026-09-23
- **Estabilidad interna:** el flujo de recepción de equipos en tránsito (reimprimir etiqueta) queda robusto en la suite automática, sin cambios visibles para el usuario.

## v1.0.148 — 2026-09-23
- **Servicio Técnico:** con la lista vacía había **dos botones «+ Nueva orden»** (el del encabezado y el del estado vacío); queda uno solo, siempre en el encabezado.

## v1.0.147 — 2026-09-23
- **POS (#173):** la **cotización** que escribe el vendedor ya no se pisa con la automática; queda la suya.
- **Inventario (#240):** el **informe público** del equipo ahora muestra el **checklist de la inspección** (con el puntaje y el grado), y la búsqueda de consultas IMEI acepta los seriales de la demo.
- **Clientes (#240):** la **garantía se sigue desde el portal**: el cliente ve el estado y las fechas de su equipo sin escribir a la tienda.
- **Finanzas (#148):** **una sola fórmula de margen por venta** para reportes, comisiones y liquidación (se terminaron las diferencias entre pantallas).
- **Resumen y Análisis (#241):** **tiles de KPI** y números con el lenguaje v2 (detrás del flag).
- **Impresión (#240):** la **cola del agente** es determinista en pruebas (piso de espera configurable) y se verificó la impresión del **certificado final** con sus PDFs de ejemplo.
- **Estabilidad CI:** la suite e2e corre en **3 shards** con **cuarentena explícita** para los specs flaky y artifacts por shard.

## v1.0.146 — 2026-09-23
- **Impresión:** la cola del agente de impresión ya no se traba si un reintento queda varado (tick de seguridad); el agente pasa a **1.7.3** con su instalador actualizado.
- **CI:** el pipeline vuelve a verde de punta a punta (backend, frontend, integración y la suite e2e completa), con reintentos acotados para la variabilidad del runner.

## v1.0.145 — 2026-09-23
- **Carrito del POS (#243 #148):** la línea colapsada muestra solo lo esencial (nombre, estado del IMEI, total y descuento); al desplegarla aparecen cantidad, precio, cupón y stock. El **descuento de la línea** baja también la **ganancia, la comisión y la liquidación** del vendedor. El **split con cuenta en dólares** toma la cotización de su fila.
- **Inventario (#217 #240):** **«Vender todos»** carga el lote elegido en el POS con sus IMEI; la ficha suma el **historial del serial** (verificaciones, consultas IMEI, reparaciones y movimientos) y el **tablero de certificaciones** con filtros y **export CSV**; los **repuestos no-OEM** se registran con nota y **foto de evidencia**.
- **Taller y garantías (#240):** el **cliente ve su equipo en el taller** desde su cuenta, con el **stepper del servicio** y los patrones v2 en Servicio y Garantías.
- **Informe del equipo (#240):** se ve si el cliente **abrió el informe** que le compartiste (visto/no visto, con conteo y fecha); se comparte por **WhatsApp o correo** desde la ficha y el portal, con registro en la cronología.
- **Finanzas (#244 #148):** la **conciliación del día** usa el día paraguayo (los cobros recién hechos ya no quedan fuera de «Hoy»); el **valor del stock** y las comisiones se calculan con el **costo real por unidad** y el **monto del consignador** entra a ese costo.
- **Operaciones (#241):** el **tablero F3** usa datos reales detrás del flag, con **checklist ejecutable de rotación de tokens** para seguridad.
- **Rediseño (#241):** **F4** lleva los patrones v2 a pedidos, clientes, finanzas, servicio y garantías, con el shell v2 **accesible AA** en claro y oscuro (detrás del flag, con capturas por dominio).
- **Impresión (#240):** **hoja de estación** verificada en serie, **certificado pulido** (A4/80 mm) y esperas robustas del agente para CI; verificación post-v1.0.144 del informe y certificado con QR.
- **Estabilidad CI (#244):** se arreglaron los 5 rojos del CI (impresión print-agent, documentos, conciliación FIN, split POS y comprobante rápido) y se estabilizaron los e2e.

## v1.0.144 — 2026-09-22
- **Finanzas / Inventario:** el **costo de repuestos no-OEM** cargado en la inspección entra al **costo real** de la venta por IMEI y a la base del seguro (ej.: costo 800.000 + repuestos 120.000 ⇒ costo real 920.000 y seguro 92.000); antes la ganancia quedaba inflada en silencio. Campo validado en servidor y con test del arnés. (#148 #240)
- **Componentes:** los **tonos de inspección** quedan en una sola forma compartida con la biblioteca (`TONOS.punto/chip/texto`), se publica el lock `oem` (repuesto no OEM) y `VistaPreviaPapel`; contrato verificado por test (lote 16, owncoding-ui v0.14.5). (#240)
- **Diseño:** plan **F4 por dominio** y switch de activación del default v2 (apagado). (#241)
- **QA / cierres:** revisión final de brechas de la épica POS (#148), cierre de Clientes #236 y verificaciones post-v1.0.143 de impresión, taller e impresión en serie, con capturas y resultados en `docs/qa/`. (#148 #236 #240 #241)

## v1.0.143 — 2026-09-22
- **Inventario — IMEI:** nueva **pantalla de consultas IMEI** (ADMIN/GERENTE) para buscar por IMEI, ver estado, costo y fecha, y **conciliar** contra el proveedor (estado, costo real, fecha del panel, orden y nota) desde la UI; el informe de dispositivo suma la **página pública `/u/<serial>`** con endpoint sin datos personales (grado, batería, controles y aviso de blacklist). (#233 #240)
- **AEX:** la cédula viaja como **CIP** y el tipo de documento se normaliza (CI/Cédula/DNI → CIP, Pasaporte → PAS, RUC → RUC) con tests y harness actualizados; la confirmación ambigua queda **fail-closed** y se concilia por referencia (`--consulta`), sin reintentos a ciegas. (#231)
- **Inspección / impresión:** certificado de inspección y **informe del dispositivo con checklist PhoneCheck** (rótulos canónicos, QR verificado y ejemplo publicado), más la **hoja de estación** para imprimir en serie desde el taller. (#240 #241)
- **Clientes / portal:** el informe del equipo se abre desde la ficha y el portal público, se comparte por **WhatsApp o correo** con registro en la cronología. (#240)
- **Taller / F3:** **stepper del flujo** por unidad en el rack (por verificar → verificado → listo) y el **tablero de operaciones F3** detrás del flag de vista previa, con tokens v2 y capturas claro/oscuro/móvil. (#240 #241)
- **Finanzas:** el margen usa el **costo real de la unidad** (IMEI, reparaciones y repuestos) y el equipo de Trade-In llega con su costo al margen y al seguro. (#148)
- **POS:** se puede **eliminar un bloque de pago** del split sin romper el cobro. (#148 §11)
- **Componentes:** lotes 11-15 — categorías con icono, celdas y montos unificados, **QR compartido**, vista previa de papel compartida, una sola regla para el estado de la unidad y el rack con `GradoBadge`/`MedidorBateria`. (#242)

## v1.0.142 — 2026-09-22
- **Inventario — inspección (PhoneCheck):** checklist por unidad con puntaje y **grado A/B/C**, batería (% y ciclos), chips de locks (Find My/MDM/SIM), repuestos no-OEM y **certificado con QR**; informe del dispositivo en 80 mm y A4 con QR al informe público, y tablero de certificaciones. (#240 #242)
- **Inventario — modo taller/rack:** vista de taller con estaciones, filtros y acciones/impresión **en serie** sobre las unidades. (#240 #241)
- **Trade-in:** valuación del equipo con grado y hallazgos al recibirlo. (#240)
- **POS:** iconos por categoría en catálogo y carrito, borradores en la demo con guardado local y la venta demo descuenta stock, marca vendida la unidad y deja cronología. (#148 #227 #242)
- **Diseño:** piloto de **tokens v2** en la tabla de inventario, la ficha de unidad y el carrito POS, con paquete de aprobación y capturas antes/después. (#241)
- **Clientes/comentarios:** menciones en comentarios de pedido con la misma regla que la UI. (#148)
- **Finanzas (demo):** saldo a favor visible en la demo, con la equivalencia con gift cards documentada. (#148)
- **IMEI/conciliación:** el timeout queda "a conciliar" con `resolvedAt`, costo real y campos normalizados en el panel. (#233)
- **Seguridad:** guía de rotación con 2FA y least privilege. (#232)

## v1.0.141 — 2026-09-22
- **Demo:** al vender en el demo, la unidad pasa a **Vendidos**, **baja el stock** del modelo y queda la **cronología** de la unidad (#227, cierra la observación del barrido #195).
- **Notificaciones:** el panel suma **tareas de taller y pedidos asignados** para el equipo (#148 §14).
- **UI:** se consolidan los **anchos de modal por tipo** en todas las pantallas (migración de usos, #237) y el lote 10 de componentes (notas, estados con badge, barras y montos).
- **QA:** recorridos de **Finanzas §17/§18/§19** y de **Clientes demo** sobre producción, más el estado del **§20 de POS** (borradores/envío).

## v1.0.140 — 2026-09-22
- **POS:** el carrito arranca con **líneas colapsadas, IMEI en línea y flecha** para expandir (#225); se quitó el campo **Fecha** (la venta es del día) (#229); la **entrega va antes del cobro** con su costo a la vista (#230); **promociones en grilla** de hasta 4 campos por fila (#238).
- **Inventario:** la tabla de unidades queda en **una sola fila** (producto + IMEI), con **foto del verificador** y **Estado centrado** (#239); la pantalla de **Alertas** vuelve a abrir en producción (#226); si el proveedor de IMEI **no responde**, la consulta queda **«a conciliar»** con su costo estimado (#233) y una confirmación AEX ambigua **se concilia sin reintentar** (#231); los datos del demo ya no dicen "demo" (**Aurora Móviles**, prefijo **AUR**) con guarda automática (#222).
- **Finanzas:** **montos consistentes** con el tope real que el sistema puede guardar (bloqueo y mensaje claros) y **analytics de caja** por turno. (#148)
- **Clientes:** la lista queda **estilo Pedidos**, con **resumen rápido** al pasar por la fila y detalle compacto (#236).
- **Diseño:** **contraste AA** de los tokens de texto en tema claro (#176) y restos del shell ordenados (#180).
- **Plataforma:** el menú de tres puntos ya no permite **eliminar la cuenta de un toque** (va a Configuración con confirmación fuerte) y no repite tema/cerrar sesión (#228); la página `/demo` queda más directa (#235); los **logs de deploy no exponen secretos** con auditoría y checklist (#232).
- **Impresión:** guía de aplicación de impresoras (#17: launchd + IP secundaria) y QA de comprobantes.
- **Componentes:** el **extractor de RUC vive dentro del input** y se ve también en el demo simulado (#234); **anchos de modales** consistentes con auditoría automática (#237) y formularios compartidos (#211).
- **Demo:** verificación de Inventario en demo 8/9 (0 llamadas al API); el hallazgo de **sync con POS** queda trackeado en #227.

## v1.0.139 — 2026-09-21
- **Caja / POS:** **ventas por caja y corte por sesión**: cada turno muestra lo vendido y se cierra con su corte. (#148 §18)
- **Clientes:** la **venta del POS demo entra en la ficha del cliente** y se sumó la evidencia post-deploy del dominio. (#160 #187)
- **Impresión:** **comprobante rápido desde Vendidos** sin salir de la lista, con recorrido de comprobantes/PDFs verificado en producción. (#215 §10 #185)
- **Pantallas / Diseño:** la lista de precios y el comparador viven **dentro del panel** (se retira la página vieja de Trade-In), tooltips de una frase en las acciones y datos de la unidad, y colores a **tokens de tema** con modo oscuro/accesibilidad del POS verificados. (#180 #215 #176)
- **Inventario / Demo:** el demo muestra el **catálogo y las alertas de reposición** al día (umbral simulado, sin API). (#195)
- **Componentes:** **ciudad con departamento automático**, nombres SIFEN y tamaños de campo, con colores de pantalla a tokens. (#176)
- **QA:** demo público consolidado v1.0.137 con dominios y claro/oscuro (#194 #196 #198) y recorridos de Finanzas y Clientes en producción. (#185 #187)

## v1.0.138 — 2026-09-21
- **Tránsito / Inventario:** cada lote muestra cantidad, envío y llegada; se puede **recibir el lote completo** eligiendo el depósito destino (recién ahí suma stock) y **reimprimir las etiquetas del lote** desde la fila. Las **ubicaciones tienen color propio**. (#218)
- **Demo:** Finanzas al día con 9 medios verosímiles, caja con turno del equipo ficticio, conciliación completa y pedidos con el prefijo de la empresa; la tienda demo pasa a **Aurora Móviles** y los datos ya no dicen "demo". (#190)
- **Portal / Cotizaciones:** el logo respeta el tema (claro/oscuro) también con los enlaces nuevos, y la **página pública del pedido muestra quién atendió** sin abrir "Tus datos". (#186)
- **Shell:** se retiró CSS muerto y la paleta "Ir a…" inalcanzable (Ctrl+K sigue abriendo la búsqueda global). (#180)
- **QA:** verificación post-deploy del demo público v1.0.136 (0 llamadas al API real), barrido del demo por dominio y recorridos de Clientes/Inventario en producción. (#194 #196 #198 #187)

## v1.0.137 — 2026-09-21
- **Finanzas y Reportes (Lote 6-C):** tablas y filas compactas alineadas a la biblioteca, **sin scroll horizontal** en las 8 vistas medidas (1280/1440), con estados vacíos coherentes y acciones a la vista. (#169)
- **Inventario:** cada **ubicación tiene su color** (se elige al crearla/editar y se usa en la tabla y las etiquetas) y se puede **recibir un lote completo** de un traslado con depósito destino. (#218)
- **Interfaz:** el interruptor se unifica en el objeto **Switch** (se retira el `Toggle` viejo) y las celdas de dato/monto, avisos y skeletons salen de los objetos compartidos; la auditoría de duplicación queda al día. (#186 #211)
- **QA:** recorrido del POS en producción v1.0.136 (10/12 pasos verdes, con 2 hallazgos de split/cierre documentados para POS), verificación post-deploy de Clientes demo y del dominio Impresión.

## v1.0.136 — 2026-09-21
- **Inventario:** tabla compacta con columnas reordenadas y **costo en USD editable en la fila** (con el formateador canónico), menú de acciones por unidad y estados visuales; **acciones masivas por lote** (verificar, reservar, dar de baja, enviar a revisión, cambiar ubicación, imprimir etiquetas, exportar CSV, copiar IMEIs) y **ordenamiento inteligente** (modelo 17→13, costos, etc.) con pestaña **Vendidos**. (#216 #217)
- **IMEI:** el modo **simulado se avisa antes de confirmar** — la consulta muestra que es simulada y con costo 0 (sin llamadas ni cargos); el flujo real queda igual, con confirmación explícita. Sin LIVE. (#193 #200)
- **Demo:** la verificación de IMEI funciona contra el mock del backend, la tienda ficticia pasa a **Aurora** (con prefijo de pedidos propio), los **pedidos quedan asociados a los clientes** con historial variado y el sweep de la palabra "demo" sigue avanzando. (#213 #215 #219)

## v1.0.135 — 2026-09-21
- **Servicio y Garantías:** un solo módulo con pestañas (Todo/Servicio/Garantías) y etiqueta de tipo por registro; una **garantía puede convertirse en orden de servicio** conservando el historial y se ve en qué orden entró. (#224)
- **Identidad de usuario:** un único objeto (`PersonaChip`) resuelve la foto (subida → Google → iniciales) y el primer nombre, adoptado en presencia, pantalla de bloqueo y pedidos; se suman objetos compartidos de biblioteca (celdas, montos, teléfono/WhatsApp y estados de pedido). (#211)
- **Impresión:** etiquetas de unidad con **QR, IMEI legible y bloques separados**, verificadas en producción con su evidencia por tamaño. (#220)
- **Base de datos:** migración aditiva e idempotente que vincula la orden de servicio con la garantía de origen.
- **QA:** verificaciones post-deploy documentadas de Finanzas (#144 #161 #162 #171 #209), del topbar (#223) y de la demo/POS (acceso anónimo y venta).

## v1.0.134 — 2026-09-21
- **Envíos AEX:** contrato de envíos alineado a la documentación del proveedor (respuestas en array/objeto, destinatario y direcciones) y **confirmación bloqueada** hasta contar con datos reales de remitente y destinatario: se puede **cotizar**, no confirmar envíos con identidades de ejemplo. (#3)
- **POS / Pedidos:** desde Inventario se puede **vender todos** los equipos seleccionados con el carrito precargado (#217); la cronología y los pagos del pedido muestran **foto y primer nombre** de quien actuó (#219).
- **Impresión:** la etiqueta de unidad suma **QR, IMEI legible y bloques separados**, con evidencia por tamaño (#220); el comprobante de IMEI conserva los **últimos 4 dígitos** del equipo (#203).
- **Demo:** los **agregados de clientes** (total gastado, pedidos, últimas compras) se calculan como en la cuenta real (#221 #213).
- **Encabezado:** el topbar muestra solo la marca **MobOS** (#223).
- **Consistencia:** montos de pantalla unificados, escape de textos y estados vacíos con la biblioteca compartida (#211).

## v1.0.133 — 2026-09-21
- **«Último usado» en todo el sistema:** un único helper documentado (namespace `mobos:<área>:<dato>`, con migración del formato anterior) recuerda la última selección en POS (cuenta y entrega), Finanzas (Gastos y Conciliación), Clientes (filtros y plantilla de WhatsApp), Garantías, Inventario (motivos y depósitos), menú/grupos del shell, Auditoría e Historial; siempre visible y cambiable, y en el demo vive solo en la pestaña. (#209)
- **Pantalla de bloqueo:** muestra la foto real del usuario (o iniciales) y los logos de MobOS y de la tienda según el tema. (#210)
- **Actualizaciones:** cuando hay una versión nueva desplegada, la app avisa y permite recargar de forma controlada, sin quedar en una versión vieja por caché y sin romper el modo offline del POS. (#214)

## v1.0.132 — 2026-09-21
- **Impresión:** rediseño integral de los imprimibles (comprobante rápido/completo/detallado en A4 y térmicos 58/80, nota de entrega, remisión, recibo, proforma, reporte y etiquetas) con **espacio real para firmas, aclaración, CI y observaciones**; evidencia por tamaño en `docs/qa/206-imprimibles/`. (#206)
- **POS / Pedidos:** el comprobante vuelve a ofrecer **80 mm y abre en 80 mm por defecto**; el nivel y el formato se eligen con **íconos** (nivel rápido por defecto) y se recuerda la última combinación; el encabezado y la cronología muestran **foto (o iniciales) y solo el primer nombre**. (#207 #208 #212)
- **«Último usado» como predeterminado:** cuenta de cobro y tipo de entrega en el POS, Gastos y Conciliación en Finanzas, e impresora/formato por tipo de documento. (#209)
- **Landing:** rediseño integral con los módulos nuevos, portal, impresión/offline y un **verificador de IMEI simulado** (sin llamadas ni costo, estados honestos). (#202 #203)
- **Demo:** inventario demo con **iPhones serializados, IMEIs ficticios, equipo, clientes y pedidos de ejemplo**, todo en memoria (session-only). (#213)
- **Consistencia visual:** biblioteca de objetos compartidos (avisos, tablas, fechas 24 h, portapapeles y descargas) adoptada en las pantallas, con auditoría de duplicación. (#211)
- **Resumen:** la portada avisa cuando el reporte del servidor llega **truncado**, en vez de mostrar números incompletos como totales. (#171)

## v1.0.131 — 2026-09-21
- **Inventario / IMEIcheck:** la ficha de la unidad suma **Consulta de IMEI** (precheck con costo visible → confirmación explícita → resultado con fuente y hora; "No verificado" ante pendiente o fallo, nunca "Limpio"); en demo se **simula** y queda marcado. Se suma la **matriz completa de mocks** y el documento con el procedimiento de la **única consulta Apple Basic** autorizada. (#193 #200)
- **Herramientas:** harness de **sandbox AEX** para cotizar, generar una guía y consultar seguimiento sin tocar producción. (#3)
- **Demo:** todo funciona con datos ficticios y **solo en memoria de la pestaña** (nada se persiste al recargar), con guía visible de cómo funciona y banner; verificación post-deploy del demo en verde para PLT, PRN, FIN y CRM. (#196 #198 #201 #204)
- **Pedidos / POS:** los métodos de entrega nuevos muestran su nombre y se suma la cobertura e2e de **fulfillment por método**; barrido de accesibilidad y responsive 360/768; bordes de venta en demo (split USD, períodos). (#173 #199 #204 #205)
- **Finanzas:** el seguro queda persistente en la demo, la transferencia ya no ofrece USDT y los lotes de conciliación no se reasignan; e2e de caja y conciliación; pulido de horas 24 h, vacíos y textos. (#204 #205)
- **Impresión:** etiquetas de estado unificadas, vacíos con ayuda, QR del comprobante en demo y bordes de cola (incierto/lote); specs estabilizados. (#199 #204 #205)
- **Clientes / Configuración:** el portal vigente se puede regenerar desde la ficha; ayuda visible al aceptar una invitación; menú de acciones en español sin entrada duplicada; etiquetas y avisos consistentes. (#199 #204 #205)

## v1.0.130 — 2026-09-21
- **IMEIcheck (Fase 1):** el adaptador suma el **catálogo live** del proveedor (IDs reales) y el **mapeo de campos para ambos formatos** con el **costo real informado**; sigue todo en modo mock por defecto, sin cargos automáticos ni llamadas pagas sin configuración explícita. (#193 #200)
- **Clientes:** la ficha del cliente suma el **comprobante de verificación de IMEI** (simulado en demo, con los datos del equipo y la fuente). (#203)
- **Finanzas:** cobertura e2e de **caja y conciliación** y auditoría de efectivo que **no pierde borradores**; corrida post-deploy del demo anónimo documentada. (#196 #199)
- **POS:** barrido **responsivo 360/768** con capturas y caza de flakes. (#199)
- **Arreglo:** el **buscador de vendedores de Comisiones** ahora filtra de verdad al escribir (antes solo mostraba los primeros resultados). (#141 #199)

## v1.0.129 — 2026-09-21
- **Pedidos:** la página pública del pedido pasa a su dirección canónica `clientes.moboss.online/pedidos/<token>`, con redirects que conservan el token (los QR y enlaces viejos siguen abriendo); el QR impreso y los enlaces del comprobante apuntan a la nueva.
- **Demo completa:** POS, Finanzas, Clientes y Servicio Técnico e Impresión funcionan en modo demo con datos ficticios y sin tocar el API real; cada guardado avisa que es simulado. (#194)
- **Facturación/IMEI:** llega **IMEIcheck.net en modo mock** (Fase 1): validación del IMEI (15 dígitos + Luhn), estados honestos (pendiente o sin dato nunca dicen "Limpio"), token solo en el backend y consulta con costo confirmado, idempotencia y registro auditable. Sin llamadas reales salvo configuración explícita. (#193)
- **QA:** scripts y specs reutilizables de verificación del demo público y la página del pedido, con capturas y JSON de resultados. (#196 #198)

## v1.0.128 — 2026-09-21
- **Pedidos / POS:** cada método de entrega (envío, retiro en tienda, retiro en otra sucursal, traslado) tiene su propia máquina de estados (un retiro no pasa por "listo para enviar") y el **seguimiento público** muestra el tipo, el encabezado correcto y la línea de progreso con fechas; «Dividir saldo» ahora precarga el monto en el bloque nuevo. (#187 #191)
- **Demo:** la **demo pública es anónima** y 100 % local con datos ficticios: no consulta el API ni necesita sesión, con banner de datos ficticios y aviso al guardar. (#192)
- **Impresión:** el enlace de instalación del agente que publica el manifest ahora apunta al backend (donde vive el instalador): el `curl | bash` documentado deja de recibir la página de la app. (#185)
- **Navegación / Equipo:** la identidad de la tienda se toma del servidor (no cae en "Mi tienda"), el técnico entra a su taller (sin CTA de POS que lo rebote) y el reparto tiene rutas propias: Repartos y Rendiciones. (#179)
- **Demo (Finanzas):** el seguro de ventas avisa que es modo demo (sin "Falta sesión") y la caja demo muestra su apertura coherente. (#188)
- **Demo (Clientes):** la ficha del cliente abre con datos demo y `?cliente=` ya no llama al API real; los guardados quedan deshabilitados con aviso. (#189)
- **QA:** recorridos funcionales en producción de Finanzas (#185), Clientes/públicos (#187) y POS (#187) documentados con capturas en `docs/qa/`.

## v1.0.127 — 2026-09-21
- **POS:** el catálogo muestra modelo, capacidad y stock de cada equipo, y el código escaneado pide confirmación antes de entrar a la venta; los montos aceptan hasta los límites de venta, el botón principal suma **Guardar pedido** y **Dividir saldo** propone lo que falta en la moneda de la cuenta. (#175)
- **Pedidos:** la confirmación muestra el **número de pedido creado** con acceso directo, el detalle permite **cobrar el saldo** con el mismo modal de cobros y editar la **nota interna** en línea; la lista rotula **Hoy / Ayer / Anteayer**. (#175)
- **POS / Analytics:** el tablero suma **selector de período** (hoy, 7 días, mes) y **cobros por cuenta**; el carrito ya no deja descuentos residuales y muestra cliente, vendedor y tipo de entrega. (#175)
- **Finanzas:** Resumen y Análisis salen de un **backend único de métricas** con indicadores compartidos y portada ejecutiva; Reportes reutiliza los cálculos y el calendario de Ganancias. (#171 #181)
- **Seguridad:** el seguimiento público de pedidos y las garantías/portal ya no guardan tokens en claro (hash con rotación) y suman límite de uso; el reporte de errores tiene cupo diario por IP. (#178)
- **Rendimiento (Inventario):** índices nuevos para las búsquedas del POS, seriales, listado de pedidos y kardex (con volumen: el catálogo pasó de ~1,2 s a ~0,2 s). (#177)
- **Impresión:** checklist de prueba física de la Mac del local y cobertura nueva de cola/cancelación/estado incierto, con flakies del spec estabilizados. (#170 #183)
- **Pulido:** Inventario con un solo título, búsqueda compartida y estados vacíos coherentes; documentación interna de Clientes, Garantías y Servicio Técnico. (#184 #182)

## v1.0.126 — 2026-09-21
- **Configuración y Equipo:** las subpáginas quedaron ordenadas por grupo con enlace estable y los formularios viven en un panel a la derecha en escritorio (apilados en móvil), con más densidad y sin scroll horizontal. (#165)
- **Seguridad:** el enlace público del borrador ahora vence a los 7 días, se puede revocar, tiene límite de uso y el reingreso con PIN del dueño limita intentos; queda el informe de auditoría con los pendientes de otras superficies. (#172)
- **Clientes y Garantías:** ambas pantallas migraron a filas compactas con las acciones a la vista y los objetos compartidos, sin scroll horizontal. (#166)
- **Portal del cliente:** encabezado, secciones y estados unificados, el saldo queda primero, pedidos y comprobantes más legibles y mobile impecable; la nota pública de la tienda aparece cuando existe. (#174)
- **Compras y Proveedores:** filas compactas y acciones a la vista, alineadas con la biblioteca de objetos. (#167)
- **POS offline (Fase 2):** los conflictos al sincronizar se clasifican (stock, precio, cliente, duplicada, permiso o vencida) con sugerencia y acciones Reintentar/Descartar; reporte de lo vendido sin conexión, tasa de éxito y tiempos; tope de 200 ventas en cola y vencimiento a los 7 días sin perder datos. (#168)

## v1.0.125 — 2026-09-21
- **Finanzas:** nueva pantalla de **Conciliación** por cuenta, medio de pago y procesadora: cobros y lotes de acreditación, diferencias y estado (pendiente, conciliado o con diferencia), con la foto del cobro sobre la cuenta usada al momento de cobrar. (#144)
- **Resumen:** se unificó **Análisis con Resumen** sin duplicar métricas: ticket promedio y variación se calculan una sola vez y el panel muestra la vista ejecutiva y la extendida. (#145)
- **Pedidos:** la **entrega queda separada del pago**, con estados propios según el tipo: retiro (pendiente → preparando → listo para retirar → retirado) y reparto (enviado, en camino, no entregado, parcial); la app ofrece solo los pasos válidos y la cronología registra cada cambio. (#152)
- **POS:** los **borradores se comparten con un enlace público del carrito** sin cuenta (copiar, WhatsApp o correo) y el cliente ve el detalle con el botón de checkout que abre el WhatsApp de la tienda; al retomar un borrador, el POS avisa si cambió el stock y permite vender igualmente o volver atrás. (#154)
- **POS:** nuevo **tablero de Analytics del día** (ventas contra ayer, ticket promedio, ítems por pedido, top productos, ventas por vendedor y sucursal, cobros por medio) y **menciones @** en los comentarios internos de los pedidos. (#156)

## v1.0.124 — 2026-09-21
- **Finanzas:** la **caja** se audita por rango: efectivo inicial y recibido por sesión, cada cobro o movimiento con pedido, cliente y vendedor, y el estado **verificado / pendiente / con diferencia** con su observación, quién auditó y un resumen de diferencias y pendientes. (#161)
- **Finanzas:** el **seguro de ventas de la empresa** (% sobre el costo) se configura en Configuración → Negocio y entra en la prioridad del seguro; el **costo real** (costo + seguro) ya baja el margen en Resumen, Análisis, comisiones y reportes. (#162)
- **Finanzas:** **cuentas de cobro** más densas y con **nombre automático**, buscadores de titulares/empresas en tiempo real y **medios de pago configurables**: efectivo multi-moneda, transferencia, tarjeta con procesadoras, Pix, USDT y canje. (#141 #142)
- **Finanzas:** **empresas/personas jurídicas y titulares privados** con buscador por nombre, cédula o RUC; los datos legales quedan separados de la información pública de la tienda. (#143)
- **Resumen:** **reporte ejecutivo A4 de una hoja** con KPIs y variación, cobros por medio de pago, rentabilidad y alertas, legible también en blanco y negro. (#146)
- **Diseño:** **biblioteca de objetos compartidos** (búsquedas, interruptores y segmentados) aplicada en las pantallas prioritarias, con los límites de monto unificados. (#147)
- **Pedidos:** el **seguimiento del cliente** y el **contenedor del pedido** se reordenaron con secciones plegables, avatar en la cronología y más densidad; el **logo ahora sigue al tema** (fondo oscuro → logo claro). (#163 #164)
- **Impresión:** la **confirmación del papel** ya no se pierde si hay otra confirmación en vuelo; la validación automática reintenta en lugar de descartarse. (#138)
- **Facturación (SIFEN):** quedan los **fundamentos de la facturación electrónica** (Fase 1, sin certificado); la emisión real llega en la Fase 2 y por ahora todo sigue como documento no fiscal. (#130)

## v1.0.123 — 2026-09-21
- **POS / Equipo:** **bloqueo de sesión con PIN** por inactividad (la caja queda protegida si te alejás), menú de tres puntos, preferencias y **notificaciones**. (#158)
- **Equipo:** los **PIN del staff ahora aceptan de 4 a 6 dígitos** y se suma la **documentación interna con buscador**. (#159)

## v1.0.122 — 2026-09-21
- **Ventas / POS:** el cliente se busca con **pre-clientes por RUC**, nombres normalizados y correo recordado para la factura. (#150)
- **Ventas / POS:** el **botón principal sigue el estado del pago** y la **cotización de la moneda es automática** al cobrar en dólares. (#151)
- **Ventas / POS:** **cuentas de cobro con buscador contextual** (banco, titular, moneda, logo y estado). (#153)
- **Pedidos:** detalle con **transacciones** y lista con **estados visuales** (timeline y acciones por estado). (#155)

## v1.0.121 — 2026-09-21
- **Ventas / POS:** nueva pantalla de carga de venta: formulario más limpio, **carrito fijo en el panel derecho** y mejor uso del espacio; se adaptan los flujos guiados. (#149)
- **Inventario:** **carga rápida de equipos con costo diferido** (en Gs o USD con cotización) e historial de cambios; **búsqueda de productos** con disponibilidad por sucursal, por modelo/capacidad/color y soporte del **escáner**, integrada Inventario → Productos → POS. (#135 #157)
- **Clientes:** **vista por actividad**, perfil más completo, alta con **dos nombres** y **seguro del cliente** (toggle) con su migración. (#160)

## v1.0.120 — 2026-09-21
- **Ventas / POS:** podés **vender sin internet**: la venta queda guardada en el equipo y se envía sola al reconectar, con el estado de la cola a la vista y la venta marcada para revisión; el catálogo queda disponible sin conexión. (#131)
- **Impresión:** la cola muestra los pendientes con su usuario y permite **cancelarlos de a uno o en lote**, con aviso anti-duplicados ("ya hay una impresión pendiente"); la prueba de impresión se confirma validando el **código del papel**; el instalador del agente ya trae el **USB directo adentro** (sin pasos extra). (#128 #138 #96)
- **Bancos:** catálogo actualizado con logos (se quitan Regional, Visión y BBVA) y el selector ya no se limita a 8 bancos. (#139)
- **Campos:** los últimos campos sueltos de dinero y porcentaje —Caja, límites de Configuración, crédito del cliente y pago al consignador— usan los campos compartidos: separador de miles y coma decimal. (#136)
- **Acceso:** un vendedor **sin sucursal asignada ya puede entrar con su PIN**. (#137)
- **Otros:** pruebas automáticas más estables (impresión e inventario) y, desde ahora, esta sección resume cada entrega en lenguaje de negocio. (#126 #132 #140)

## v1.0.119 — 2026-09-21
- **Otros (Resumen):** el panel de inicio ahora muestra primero lo que hay que
  resolver (pendientes) y los accesos rápidos, con una jerarquía más clara.

## v1.0.118 — 2026-09-21
- **Pedidos:** la lista es una tabla compacta con fecha, nombre y código con
  guion (MOB-#0001); el pedido se abre por su identificador interno, los códigos
  viejos se normalizan y se agrega acceso por QR regenerable, actor, plazo,
  comprobantes en tres modelos (A4 y 58 mm) y búsqueda por modelo del catálogo.
- **Ventas:** cargar venta vuelve a ser **una sola pantalla** (sin pasos
  numerados), con más aire y orden nuevo en pantallas grandes; los combos y los
  puntos de fidelización vuelven a quedar registrados en la venta.
- **Clientes:** mini CRM completo: tabla con búsqueda instantánea, ficha con
  pestañas (Resumen, Pedidos, Cronología, Estadísticas y Datos), deuda desglosada
  por pedido, analítica, informe descargable, WhatsApp con plantillas y vista
  previa, autorizaciones de mayorista/crédito trazables, comentarios internos,
  facturación histórica y direcciones editables.
- **Inventario:** tabla compacta con condición y ubicación por color; cronología
  por unidad con la persona real y verificación con foto; kardex por producto con
  saldo corrido y export CSV; importador CSV/XLSX con validación fila por fila y
  deshacer. En Servicio Técnico: costos desglosados, checklists configurables y
  catálogo con buscador; el resumen muestra el costo pendiente y avisa cuando el
  margen queda incompleto.
- **Impresión:** la auditoría muestra los movimientos de impresoras y puentes en
  español, con búsqueda por IMEI/job/impresora, filtros por persona y fecha,
  export CSV y rastro al cambiar el punto de reorden de un producto.
- **Finanzas:** alta de cuentas de cobro más corta (campos de banco, cuentas
  predeterminadas con logo y descuento) y logo propio por banco del catálogo;
  Caja ya no repite el título de la página.
- **Portal:** la nota pública de la tienda llega al portal del cliente (con el
  contrato de privacidad) y el portal de clientes ya puede llamar al API desde
  `clientes.moboss.online`.
- **Otros:** shell y topbar unificados (Lote 1 del rediseño); PIN enmascarado; en
  Equipo, la ficha del integrante vuelve a mostrar la foto (o iniciales) y la
  sucursal.

## v1.0.117 — 2026-09-21
- **Ventas:** primer reordenamiento de la carga de venta, con resumen fijo en
  pantalla.
- **Otros:** URLs simples y profesionales (`/ventas`, `/pedidos`, `/clientes`,
  `/configuracion/…`) con redirección de los enlaces viejos; se documentó la
  topología de trabajo con el rol Orquestador separado del integrador.

## v1.0.116 — 2026-09-20
- **Impresión:** puentes remotos por sucursal con estado vivo, cola honesta
  (reintentos y aviso de "sin respuesta"), comprobantes nítidos con QR, etiquetas
  de góndola con código de barras, impresión del cierre de caja y del resumen del
  día, y documentos no fiscales (nota de entrega, remisión, recibo y proforma).
- **Portal:** portal público del cliente por QR (cuenta, saldo, pedidos, garantías
  y cuotas) en su propio subdominio.
- **Finanzas:** caja con turnos por usuario y arqueo por denominación;
  conciliación bancaria por importación de extracto; comisiones liquidadas por
  vendedor con comprobante, QR y verificación pública.
- **Clientes:** campañas de recompra y cobranzas/recordatorios por WhatsApp con
  plantillas y mora; alta de clientes en lote.
- **Inventario:** conteos auditables con aprobación; compras con recepción
  parcial y devolución a proveedor; devoluciones con reposición de stock y saldo
  a favor; valuación automática de Trade-In; traslados AEX.
- **Pedidos/Ventas:** ventas suspendidas recuperables y seña/pedido especial
  vinculada al saldo.
- **Otros:** permisos granulares por acción aplicados en el servidor; listas de
  precios completas; búsqueda global; monitor de sincronización y estado de
  dispositivos; instalador del agente de impresión en un solo paso.
