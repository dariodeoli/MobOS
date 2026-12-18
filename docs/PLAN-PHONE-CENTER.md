# Plan: lo que conviene traer de Phone Center a MobOS

Relevamiento hecho el 2026-12-02 sobre el repo `phone-center-main` (una sola página de 8.095 líneas + 20 archivos auxiliares, sobre Firebase) y comparado contra el código de MobOS.

Regla del plan: se copia la **idea y la regla de negocio**, no la implementación. Phone Center calcula números de venta en el navegador, guarda fotos en base64 dentro de la base, identifica al funcionario con un nombre elegido a mano y protege el panel con un PIN que se rompe en segundos. En MobOS todo eso va por servidor, con sesión, permisos y auditoría.

---

## 1. Qué tiene Phone Center, módulo por módulo

| Módulo | Qué hace | MobOS hoy |
|---|---|---|
| Entrada y salida con foto | Reloj, foto con cámara frontal, retraso y salida anticipada según horario + tolerancia | **Falta** |
| Checklist del día | Tareas por turno, «cada uno» o «uno del equipo», tablero del dueño y % de 7 días | **Falta** (el módulo `agenda` está en el catálogo sin nada detrás) |
| Ficha del funcionario | C.I., ingreso, salario, IPS, banco, emergencia, familiares, calendario de cumpleaños | **Falta** (solo existe el usuario) |
| Recibos de sueldo | Haberes y deducciones por mes, neto, monto en letras, PDF, borrador/pagado | **Falta** |
| «¿Cómo nos conoció?» | Obligatorio al cobrar, 13 orígenes, se guarda en el cliente | **Falta** |
| Pedido exclusivo | Chips de servicios, apps y chip de operadora; sale en el ticket | **Falta** (solo nota libre que no se imprime) |
| Cotizador de cuotas | Por modelo, lista de varios, con entrega, por monto; imagen y texto para WhatsApp | **Falta** (hay cuotas de crédito propio, no simulador) |
| Precio contado / lista y 3 países | Fórmula desde costo en US$, redondeos, lista PY/BR/AR | Parcial (listas de precios y US$; sin contado/lista ni vista por país) |
| Declaración jurada de equipo usado | Checklist completo, bloqueo por blacklist o iCloud, 7 fotos, PDF | Parcial (trade-in completo, sin documento) |
| Sugerencia de accesorios y combo | Compatibles con el iPhone del carrito; templado + funda con descuento automático | Parcial (existe `compatibleModels` y combos; la caja no los usa) |
| Cumpleaños de clientes | Con consentimiento, aviso 7 días antes, botón «Saludar» | **Falta** (el cliente no tiene fecha de nacimiento) |
| Punto de equilibrio | Cuánto falta para cubrir fijos, celulares que faltan, proyección | Parcial (solo como respuesta del asistente) |
| Gastos con pagos parciales | Pagos por mes, entidad obligatoria, calendario de vencimientos | Parcial (gasto pendiente/pagado, sin parciales) |
| Lectura de factura con IA | Foto → proveedor, RUC, IVA 10/5, total | **Falta** |
| Sorteo | Cupón automático por venta, numeración transaccional | **Falta** |
| Envíos | Historial por ciudad, QR a la ubicación, etiqueta A4 de media hoja | Parcial (AEX, etiqueta 10×15, delivery propio) |
| Servicio técnico | Tablero, peritaje, «no enciende», cobrar y entregar | **Ya está** en MobOS |
| Devoluciones, cierre de caja, conciliación, comisiones | — | **Ya está**, y mejor resuelto |

---

## 2. Orden propuesto

Cada etapa es una rama y una issue propia. Tamaños: **S** chico, **M** medio, **L** grande.

### Etapa 0 — Publicar el carrito (S)
La rama `feat/carrito-rediseno` ya está lista; falta integrarla y publicar.

### Etapa 1 — Datos de la venta (S)
Dos campos en el cobro que existe hoy.

- **Origen del cliente**
  - `Customer.acquisitionSource` + `acquisitionDetail`; `Order.acquisitionSource` + `acquisitionDetail` (se congela en la venta).
  - Lista de orígenes configurable por tienda, con la de Phone Center como valor inicial.
  - Se precarga desde el cliente; si el cliente no lo tenía, la venta se lo guarda.
  - Obligatorio u opcional según un ajuste de la tienda.
  - Reporte «De dónde vienen las ventas» en Resumen.
- **Pedido del cliente**
  - `Order.customerRequests` (Json: servicios, apps, operadora, texto libre).
  - Chips configurables; elegir una app marca sola «Instalación de apps».
  - Se imprime en el ticket y en el comprobante A4, y queda visible para el técnico.

### Etapa 2 — Asistencia: entrada y salida (M)
Detalle en la sección 3.

### Etapa 3 — Checklist del día (M)
Detalle en la sección 4.

### Etapa 4 — Ficha del funcionario y recibos de sueldo (M)
Detalle en la sección 5.

### Etapa 5 — Herramientas para vender por WhatsApp (L)
- **Simulador de cuotas**: tabla de tasas por plazo y redondeo configurables por tienda. Regla de Phone Center: `financiado = precio / (1 − tasa)`, `cuota = redondeo hacia arriba(financiado / n)`. Modos: por modelo, varios modelos, con entrega, por monto.
- Salida con `CompartirImagen` y `CompartirPdf`, que ya existen, más el texto para pegar.
- **Lista de precios por país**: mostrar la lista en Gs, US$, R$ y AR$ con la cotización de `/api/fx`, que ya existe (falta sumar ARS).
- Una imagen por color cuando el producto tiene fotos por color (`ProductImage.variantKey` existe y nadie lo usa).

### Etapa 6 — Caja más inteligente (M)
- **Accesorios sugeridos**: con un teléfono en el carrito, mostrar hasta 6 accesorios compatibles y con stock (ya existe `compatibleModels`).
- **Combo automático**: teléfono + templado + funda aplica el descuento del combo y se quita solo si deja de cumplirse.
- **Declaración jurada del equipo recibido**: PDF con datos del cliente, checklist, estado de IMEI e iCloud y firmas. Bloqueo si el IMEI está reportado o el iCloud activo. Fotos de la cédula en el almacén de archivos.

### Etapa 7 — Dueño y finanzas (M)
- Tarjeta de punto de equilibrio en Resumen.
- Pagos parciales en gastos y calendario de vencimientos.
- Cumpleaños de clientes con consentimiento y plantilla de saludo.
- Lectura de factura de compra con IA (opcional, con tope de uso por tienda).

### Lo que no conviene traer
- Sorteo, biblioteca de flyers y lista mayorista «del colega»: son a medida de ese negocio.
- Factura preimpresa por coordenadas: MobOS va por SIFEN.

---

## 3. Asistencia: entrada y salida

### Qué hace Phone Center
- Horario único de la tienda (07:40 a 16:00, tolerancia 15 min).
- Botones «Marcar ENTRADA» y «Marcar SALIDA»: abren la cámara frontal, la foto se reduce y se le estampa fecha y hora.
- Entrada después de horario + tolerancia = **retraso**, con los minutos contados desde la hora de entrada. Salida antes de hora = **salida anticipada**.
- El dueño ve el día (foto, hora, estado), el resumen del mes (días, retrasos, minutos, salidas anticipadas, sin marcar salida) y edita el horario.

### Qué se corrige en MobOS
| Phone Center | MobOS |
|---|---|
| La hora es la del celular | Hora del servidor (reloj de Postgres) |
| El funcionario elige su nombre de una lista | Sale de la sesión; nadie marca por otro |
| Foto en base64 dentro del registro | Almacén de archivos, área `attendance-photos` |
| Un solo horario para todos | Horario por sucursal y por persona, con días de la semana |
| No hay correcciones | El dueño corrige o justifica, con auditoría |
| Sin control de lugar | Sucursal efectiva de la sesión; ubicación opcional |

### Modelo de datos (migración aditiva)
- `WorkSchedule`: `tenantId`, `branchId?`, `userId?`, `weekdays`, `startTime`, `endTime`, `toleranceMin`. Se resuelve de lo más específico a lo general: persona → sucursal → tienda.
- `AttendanceRecord`: `tenantId`, `userId`, `branchId`, `date`, y por cada marca (`checkIn`, `checkOut`): hora, estado (`ON_TIME`, `LATE`, `EARLY`), minutos, foto y horario vigente congelado. Único por `(tenantId, userId, date)`.
- `AttendanceAdjustment`: quién corrigió, qué y por qué (justificación, permiso, feriado).

### API
- `POST /api/attendance/clock` — marca entrada o salida con la foto. Devuelve hora y estado.
- `GET /api/attendance?date=` — el día, para el dueño.
- `GET /api/attendance/summary?month=` — resumen mensual por persona.
- `GET/PUT /api/attendance/schedules` — horarios.
- `POST /api/attendance/[id]/adjust` — corrección con motivo.

### Pantallas
- **Mi jornada** (todos los roles, pensada para el celular): reloj, mis dos botones, mi estado de hoy.
- **Equipo → Asistencia** (dueño y encargado): día con fotos, resumen del mes, horarios, exportar.
- **Aviso en Inicio**: «3 entradas marcadas · 1 con retraso (12 min)».

### Permisos y módulo
- Permisos nuevos: `attendance.clock` (todos) y `attendance.manage` (dueño, encargado).
- Entra en el módulo `agenda`, que ya figura en el catálogo.
- Datos de demo en `src/lib/demo/equipo.js`.

### Decisiones para tomar antes de empezar
1. ¿La foto es obligatoria o por ajuste de la tienda?
2. ¿Se puede marcar desde cualquier lado o solo dentro del local (ubicación)?
3. ¿Los retrasos descuentan algo en el recibo de sueldo o solo informan?

---

## 4. Checklist del día

### Qué hace Phone Center
- Tareas con ícono, turno (mañana o tarde), hora opcional y modo: **cada uno** (la hace cada funcionario) o **uno del equipo** (alcanza con que la haga uno).
- «Solo para»: a quién le toca; vacío = todos los vendedores.
- El funcionario ve su lista, su anillo de avance y una nota del día.
- Una tarea con hora queda **atrasada** 30 minutos después.
- El dueño ve la grilla tarea × persona, el avance del equipo y los últimos 7 días.

### En MobOS
- `ChecklistTask`: `tenantId`, `branchId?`, `title`, `icon`, `shift`, `dueTime?`, `mode` (`EACH`, `ANY`), `assigneeIds`, `roles`, `sortOrder`, `active`.
- `ChecklistCompletion`: `taskId`, `userId`, `date`, `doneAt`. Único por `(taskId, userId, date)`.
- `ChecklistDayNote`: `userId`, `date`, `note`.
- Mejora sobre el original: tareas por rol y por sucursal, y días de la semana.
- Pantallas: «Mi lista de hoy» junto a «Mi jornada»; tablero en **Equipo → Checklist**; editor de tareas.

---

## 5. Ficha del funcionario y recibos de sueldo

### Qué hace Phone Center
- Ficha: nombre, C.I., nacimiento, teléfono, dirección, estado civil, cargo, sucursal, ingreso, salario, IPS, banco, cuenta, contacto de emergencia, notas, familiares.
- Vínculo opcional con el usuario del sistema. Dar de baja sin borrar.
- Cumpleaños del funcionario y de sus familiares: calendario y aviso 3 días antes.
- Recibo de sueldo por mes: conceptos con haberes y deducciones (salario, viáticos, comisiones, bonificación, adelanto, otros), neto, monto en letras, PDF, borrador o pagado.

### En MobOS
- `EmployeeProfile` (1 a 1 opcional con `User`, así se puede cargar personal sin usuario) + `EmployeeRelative`.
- `PayrollReceipt` + `PayrollReceiptItem`, número asignado en el servidor.
- Mejoras sobre el original:
  - Las **comisiones se traen solas** de las liquidaciones que MobOS ya tiene.
  - Los **retrasos y ausencias** del mes aparecen al armar el recibo.
  - Al marcar pagado puede generar el gasto en Finanzas.
- Todo bajo un permiso nuevo `payroll.manage`, solo para el dueño. Los salarios no viajan al navegador de quien no lo tiene.

---

## 6. Problemas de Phone Center que conviene avisarle a su dueño

- El PIN del panel y el de Financiero solo tapan la pantalla: los datos se descargan igual.
- Cualquier colaborador puede borrar o alterar ventas desde la consola del navegador.
- Las fotos y comprobantes (`/_blob/…`) son públicos para quien tenga el link.
- El formulario de solicitud de crédito de la web no tiene captcha ni límite.
- Al pasar las 1.000 ventas, los saldos de cuentas y los reportes «Todo» quedan mal.
- Dos cajas vendiendo a la vez pueden repetir el número de venta.
- Registrar una devolución no repone el stock.
