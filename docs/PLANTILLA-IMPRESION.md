# Plantilla portable: impresión remota por puente

Versión portable de `docs/IMPRESION.md` para llevar a otra app. Describe cómo
cualquier usuario con sesión imprime en la impresora del local **sin cable y sin
estar en la misma red**, y qué hay que construir para repetirlo.

Marcas usadas en este documento:

- **[MobOS]** = así está hecho y funcionando en MobOS hoy.
- **[Extensión]** = no existe en MobOS; es el diseño propuesto para hacerlo
  universal (Bluetooth, serial, Windows/Linux).

---

## 1. La idea en una frase

El teléfono o la computadora del vendedor **no le habla a la impresora**: le
deja el trabajo al servidor. Una computadora del local (el **puente**) que sí
alcanza a la impresora pregunta cada 2 segundos «¿hay algo para imprimir?», lo
baja, lo imprime y avisa cómo salió.

```
Usuario con sesión (celular, 4G, otra ciudad)
        │  POST /api/print/jobs   (ticket ya armado, en base64)
        ▼
   Servidor (cola en la base de datos)
        ▲
        │  conexión SALIENTE cada 2 s: claim → heartbeat → result
        │
   Puente (agente en la PC/Mac del local)
        │  LAN / WiFi · USB · cola del sistema · [Extensión] Bluetooth / serial
        ▼
   Impresora térmica 58 / 80 mm
```

Por qué funciona desde cualquier lado:

- **El puente abre la conexión hacia afuera.** No hay que abrir puertos en el
  router, ni IP fija, ni VPN. Si el local tiene internet, alcanza.
- **El ticket se arma en la app**, no en el puente. El puente solo transporta
  bytes, así que el diseño del ticket tiene una sola fuente de verdad.
- **El permiso es la sesión.** Encolar un trabajo solo pide estar logueado en la
  empresa; configurar impresoras y puentes pide ser administrador.

---

## 2. Las cuatro piezas

| Pieza | Qué hace | Dónde está en MobOS |
| --- | --- | --- |
| **App (cliente)** | Arma el ticket (ESC/POS o raster) y decide el camino: local si esta misma máquina tiene el agente, remoto en cualquier otro caso. | `src/lib/printing/` (`escpos.js`, `tickets.js`, `ruteo.js`, `agent.js`, `puentes.js`) |
| **Servidor** | Guarda impresoras, puentes y la cola; entrega trabajos con lease; valida la confirmación en papel; audita. | `backend/app/api/print/**`, `backend/lib/print-bridge.ts`, `backend/lib/print-jobs.ts` |
| **Puente (agente)** | Servicio Node en la computadora del local: reclama, imprime, reporta. También atiende el camino local por `127.0.0.1:17890`. | `print-agent/` (`server.mjs`, `remoto.mjs`, `cola.mjs`, `transportes.mjs`, `usb.mjs`, `pair.mjs`, `config.mjs`) |
| **Pantallas** | Alta de impresoras, vinculación de puentes, ruteo, diagnóstico, cola. | `src/components/control/Impresoras.jsx`, `EstadoImpresion.jsx`, `ImpresionComparativa.jsx` |

---

## 3. Modelo de datos

Tres tablas, todas con `tenantId` (empresa). [MobOS: `backend/prisma/schema.prisma`]

### Puente (`PrintBridge`)

| Campo | Para qué |
| --- | --- |
| `name` | Nombre visible («Caja mostrador»). |
| `tokenHash` | SHA-256 del token del agente. El token en claro nunca se guarda. |
| `pairingCodeHash`, `pairingExpiresAt`, `pairingUsedAt`, `pairingAttempts` | Código de vinculación de un solo uso. |
| `branchId` | Sucursal que sirve (vacío = puente de toda la empresa). |
| `version`, `platform`, `lastSeenAt` | Presencia: qué agente corre y cuándo latió por última vez. |
| `revokedAt` | Baja: el token deja de autenticar al instante. |

### Impresora (`PrintPrinter`)

| Campo | Para qué |
| --- | --- |
| `name`, `brand`, `model`, `location` | Identificación para la gente. |
| `connection` + `destination` | Cómo llega el puente a la impresora (ver §6). `destination` es único por empresa. |
| `bridgeId`, `branchId` | Qué puente la tiene y a qué sucursal sirve. |
| `width` (58/80), `copies`, `cut`, `density`, `characters` | Perfil del papel. |
| `isDefault`, `isActive` | Predeterminada y activa. |
| `lastTest`, `testTemplate` | Resultado de la última prueba y plantilla del ticket de prueba. |

### Trabajo (`PrintJob`)

| Campo | Para qué |
| --- | --- |
| `state` | `PENDIENTE → RECLAMADO → ACEPTADO / INCIERTO / FALLIDO → CONFIRMADO`, o `CANCELADO`. |
| `path` | `REMOTO` (por el puente) o `LOCAL` (registro de lo que salió por el agente de esa máquina). |
| `payload` | Bytes del ticket en base64. Se borra al cerrar el trabajo. |
| `bridgeId`, `printerId`, `destination`, `kind`, `width`, `copies` | A dónde va y qué es. |
| `leaseId`, `leaseExpiresAt`, `attempts`, `claimedAt` | Entrega con plazo (ver §5). |
| `suffixHash`, `suffixLength` | Número secreto impreso en el papel: se guarda solo el hash y el largo. |
| `idempotencyKey`, `sourceJobId` | Evitan duplicados (únicos por empresa). |
| `requestedBy*`, `deviceName`, `reference` | Quién lo pidió, desde qué dispositivo y de qué documento. |
| `transport`, `requestedTransport`, `fallback`, `fallbackReason`, `physicalConnection`, `queueMs`, `durationMs` | Por dónde salió de verdad y cuánto tardó. |

---

## 4. API

### Con sesión de usuario

| Ruta | Quién | Qué hace |
| --- | --- | --- |
| `POST /api/print/jobs` | **Cualquier usuario con sesión** | Encola un trabajo. |
| `GET /api/print/jobs`, `GET /api/print/jobs/:id` | Sesión | Lista y estado. Nunca devuelve el payload ni hashes. |
| `POST /api/print/jobs/:id/confirm` | Sesión | Confirma en papel con el número secreto. |
| `POST /api/print/jobs/:id/cancel`, `POST /api/print/jobs/cancel` | Admin / gerente | Cancela pendientes (uno o en lote). |
| `GET /api/print/printers` | Sesión | Impresoras + puentes (para elegir dónde imprimir). |
| `POST/PATCH/DELETE /api/print/printers[/:id]` | **Solo admin** | Alta, edición, baja. |
| `GET/POST /api/print/bridges`, `PATCH/DELETE /api/print/bridges/:id` | **Solo admin** | Alta, sucursal, revocar. |
| `POST /api/print/bridges/:id/pairing` | Solo admin | Emite un código de vinculación nuevo. |
| `GET /api/print/metrics` | Sesión | Tiempos por impresora. |

### Con token del puente (`Authorization: Bearer <token>`)

| Ruta | Qué hace |
| --- | --- |
| `POST /api/print/bridge/pair` | Canjea el código por el token. Devuelve `{ token, bridgeId }` una sola vez. |
| `GET /api/print/bridge/config` | Impresoras, ancho, copias y lista de IP permitidas. La app manda, el puente obedece. |
| `POST /api/print/bridge/claim` | Reclama trabajos (`{ capacity: 1 }`). Devuelve el payload y un `leaseId`. |
| `POST /api/print/bridge/heartbeat` | Latido: presencia y renovación del lease del trabajo en curso. |
| `POST /api/print/bridge/jobs/:id/result` | Reporta `ACEPTADO`, `INCIERTO` o `FALLIDO` con el transporte real. Idempotente. |

---

## 5. Reglas duras (lo que hace que sea confiable)

Copiar estas reglas tal cual; son las que evitaron tickets duplicados o perdidos.

**Seguridad**

1. **Tokens solo como hash.** Token del puente y código de vinculación se
   guardan en SHA-256 y se comparan en tiempo constante.
2. **Código de vinculación:** 10 caracteres Crockford (`ABCDE-FGHIJ`, sin I, L,
   O, U), vence a los **15 minutos**, **un solo uso**, se bloquea a los **5
   intentos**, con límite por IP. Se muestra una vez y no se puede volver a ver.
3. **Revocar corta al instante:** `revokedAt` y el token deja de autenticar.
4. **Interruptor por empresa** (`printRemote: false`) que apaga encolar y reclamar.
5. **Topes por empresa:** 20 puentes, 200 trabajos abiertos, 20 MiB en cola,
   ~512 KiB por ticket.
6. **Nada sensible en respuestas ni auditoría:** ni payload, ni hashes, ni
   `leaseId`; las IP se guardan con el último octeto enmascarado.

**Entrega**

7. **Reclamo atómico con lease.** El trabajo pasa a `RECLAMADO` con un `leaseId`
   y vence a los **120 s**. El latido lo renueva hasta un máximo de ~10 min.
8. **Lease vencido:** vuelve a `PENDIENTE` si lleva menos de **3 intentos**; si
   no, `FALLIDO`.
9. **Sondeo con backoff:** cada 2 s; si el servidor falla, 2 → 4 → 8 → 16 → 30 s
   con ±20 % de azar.
10. **Outbox local:** si el puente imprimió pero no pudo avisar, guarda el
    resultado en disco y lo reporta después. El reporte es idempotente.

**Honestidad**

11. **Aceptado no es impreso.** Que la impresora haya recibido los bytes no
    prueba que salió papel. El ticket imprime un **número secreto** y alguien lo
    escribe en la app para pasar a `CONFIRMADO`.
12. **Incierto nunca se reintenta solo.** Si la conexión ya estaba abierta
    cuando falló, pudo haber salido: reintentar duplicaría. Queda para decisión
    de una persona.
13. **Anti-duplicados:** mismo documento + tipo + impresora dentro de **60 s**
    se rechaza mostrando el pendiente; «Reimprimir igual» es la única forma de
    forzarlo y queda auditado.
14. **Cancelar solo lo pendiente.** Lo reclamado, aceptado o incierto no se
    cancela; lo cancelado no sale al reconectar.
15. **Transporte honesto:** se registra lo pedido, lo ejecutado, si hubo
    respaldo y por qué, y la conexión física real. Nunca se deduce «USB» del
    nombre de una cola.

**A qué puente va cada trabajo** (en este orden)

1. El puente asignado a la impresora elegida.
2. El puente activo de la sucursal del trabajo.
3. El puente de la impresora predeterminada de la empresa, o el más antiguo.
4. Sin puentes: queda sin asignar y lo toma el primero que aparezca.

---

## 6. Transportes: cómo llega el puente a la impresora

El campo `destination` de la impresora dice el camino. El resto del sistema
(cola, lease, confirmación) no cambia según el transporte.

| Conexión | `destination` | Estado | Notas |
| --- | --- | --- | --- |
| **LAN por cable** | `lan:192.168.1.23:9100` | [MobOS] | Socket TCP crudo al puerto 9100. 3 reintentos rápidos para despertar la impresora. |
| **WiFi / WLAN** | `lan:<ip>:9100` | [MobOS] | Para el puente es lo mismo que LAN: la impresora tiene IP. Conviene IP fija o reserva en el router. |
| **Cola del sistema** | `cups:<nombre>` (o `usb:<nombre>`, histórico) | [MobOS, macOS] | Bytes crudos con `lp -o raw`. Sirve para **cualquier impresora que el sistema ya tenga instalada**, incluida una Bluetooth emparejada como impresora del sistema. |
| **USB directo** | impresora configurada del agente + `"usb": true` | [MobOS, falta prueba física] | `node-usb`, detecta por clase de impresora o por `usbVid`/`usbPid`. |
| **Bluetooth clásico (SPP)** | `bt:<MAC>` o `serial:<puerto>` | **[Extensión]** | Se empareja en el sistema y aparece como puerto serie: `/dev/cu.*` en macOS, `COMx` en Windows, `/dev/rfcomm0` en Linux. El transporte abre el puerto y escribe los mismos bytes. |
| **Serial / RS-232** | `serial:<puerto>@<baudios>` | **[Extensión]** | Mismo transporte que Bluetooth SPP. |
| **Bluetooth LE** | `ble:<id>` | **[Extensión]** | Cada marca usa su propio servicio; hay que partir los bytes en bloques chicos y esperar entre envíos. Dejarlo para el final. |

Para sumar un transporte nuevo en otra app hacen falta cuatro cambios:

1. Una función `enviarX(destino, bytes)` en el agente que devuelva éxito o tire
   un error marcado `incierto` si ya había empezado a escribir.
2. El prefijo nuevo en el validador de destinos del servidor (en MobOS,
   `DESTINO_RE` en `backend/lib/print-bridge.ts`).
3. La opción en el formulario de alta de impresora, con su ayuda.
4. La etiqueta en el historial (`transporte.js`) para mostrar por dónde salió.

**Respaldo:** si la salida directa por red falla por permisos del sistema, el
agente cae a la cola del sistema y lo deja registrado como respaldo con motivo.

**Sin puente en el local (solo celular):** [Extensión] un teléfono Android puede
hacer de puente con una impresora Bluetooth si corre el mismo ciclo
reclamar → imprimir → reportar. En navegador solo sirve Chrome en Android o
escritorio (Web Bluetooth / Web Serial); **Safari en iPhone no lo permite**, ahí
hace falta app nativa con el SDK del fabricante.

---

## 7. El agente (puente)

| Tema | Cómo está en MobOS |
| --- | --- |
| **Instalación** | Un comando; baja un paquete versionado del servidor, **verifica el SHA-256 antes de extraer** y solo acepta una lista cerrada de archivos. |
| **Vinculación** | El mismo comando con `--code ABCDE-FGHIJ` canjea el código y guarda el token. |
| **Servicio** | Arranca solo al iniciar sesión (`launchd` en macOS). **[Extensión]** servicio de Windows / `systemd` en Linux. |
| **Configuración** | `~/.mobos-print/config.json` con permisos `0600`: puerto, token local, impresora, ancho, copias, reintentos, `apiUrl`, `bridgeToken`. |
| **Cola local** | Persistente en disco (`cola.json`, `historial.json`); sobrevive a reinicios. |
| **API local** | `127.0.0.1:17890`: `/health`, `/diagnostico`, `/print`, `/jobs`, `/jobs/retry`, `/jobs/confirm`, `/jobs/clear`, `/historial`, `/config`. |
| **Vuelta atrás** | `"apiUrl": ""` deja el agente solo en modo local; o revocar el puente desde la app. |

Instalación en MobOS:

```bash
curl -fsSL https://api.moboss.online/print-agent/install.sh | bash -s -- --code ABCDE-FGHIJ
```

**Local primero:** si la app corre en la misma máquina que el agente y la
impresora es de su puente, imprime directo por `127.0.0.1` sin pasar por el
servidor. Cualquier otro dispositivo encola remoto.

---

## 8. Pantallas

Todo vive en **Configuración → Dispositivos** (`/configuracion/dispositivos`),
con siete paneles que quedan en la URL (`?panel=`):

| Panel | Para qué sirve |
| --- | --- |
| **Estado y sincronización** | Vista global: puentes en línea, impresoras y cola remota de la empresa. |
| **Plantillas** | Medidas y distribución de etiquetas; PDF con el mismo dibujo que la vista previa. |
| **Impresoras** | Agregar, editar y probar cada impresora. La prueba imprime un número secreto. |
| **Puentes** | Computadoras con el agente: vincular con código, asignar sucursal, revocar. |
| **Ruteo de documentos** | Qué impresora recuerda cada tipo de documento; «Olvidar» vuelve a la predeterminada. |
| **Diagnóstico local** | Agente de esta computadora, red y cobertura por sucursal. |
| **Cola e historial** | Pendientes y fallidos de esta máquina, lo que ya salió y la confirmación en papel. |

Aparte, **Configuración → Sistema · Estado del sistema**
(`/configuracion/sistema`) es el monitor de toda la empresa: ahí se ve y se
**cancela** la cola global. Regla: Dispositivos configura y prueba; Estado del
sistema monitorea. No se repiten controles entre las dos.

Para el usuario común no hay pantalla nueva: toca «Imprimir» en el pedido, la
etiqueta o el reporte, y ve el estado del trabajo.

---

## 9. Prueba de impresión con código de validación

Es la forma de **demostrar que salió papel** y no solo que la impresora aceptó
los bytes. Sirve igual para probar una impresora nueva, un puente recién
vinculado o un transporte nuevo, desde cualquier dispositivo.

### El código

Cada ticket (de prueba o real) imprime una línea `VALIDACIÓN 4821-7`:

| Parte | Ejemplo | Quién la conoce | Para qué |
| --- | --- | --- | --- |
| **Validación** | `4821` (4 dígitos al azar) | La app y el papel | Identifica el trabajo: la persona ubica la fila correcta en la cola. |
| **Sufijo** | `7` (después del guion) | **Solo el papel** | Es el número secreto. Quien lo escribe prueba que tiene el ticket en la mano. |
| **Referencia** | `TEST-MB3K9F2A-1C4E` | La app y el papel | Rastrea la prueba en el historial y la auditoría. |

Reglas del sufijo (copiar tal cual):

- El servidor guarda **solo el hash y el largo** (`suffixHash`, `suffixLength`);
  el valor nunca vuelve en ninguna respuesta.
- Admite de 1 a 8 caracteres. La prueba corta usa 1 dígito.
- La pantalla conoce el largo, así que **valida sola** al completar el número
  (con una pausa corta para poder corregir). «Confirmar» y Enter quedan de respaldo.
- La comparación es en tiempo constante. Si no coincide dice «No coincide» y se
  puede reintentar; nunca indica cuánto se acercó.
- Al acertar, el trabajo pasa a `CONFIRMADO` y la fila muestra «✓ en papel».

### Los siete tickets de prueba

El botón **Imprimir prueba** de cada impresora abre un selector. [MobOS: modelo
`paginaDePrueba` en la biblioteca compartida `owncoding-ui`; adaptador en
`src/lib/printing/tickets.js` y `plantillaPrueba.js`]

| Tipo | Qué imprime | Qué verifica |
| --- | --- | --- |
| **Prueba corta** (predeterminada) | Título y validación; fecha opcional. | Que llega y sale papel, gastando lo mínimo. |
| **Prueba completa** | Trazabilidad entera: impresora, equipo, usuario, puente, método, conexión, QR y código de barras. | El camino completo, auditable. |
| **Ticket de pedido** | Un pedido de ejemplo. | El diseño real del pedido. |
| **Ticket con QR** | QR grande. | Que el lector del teléfono lo lee. |
| **Ticket completo de venta** | Una venta de ejemplo con totales. | Columnas, montos y pie. |
| **Caracteres y formato** | Acentos, ñ, negrita, tamaños, alineación. | La tabla de caracteres de la impresora. |
| **Prueba de corte** | Cuatro secciones, una por variante de corte. | Cuál variante corta bien en ese modelo. |

### La plantilla de la prueba

Se edita desde la ficha de la impresora (**Plantilla**) y se guarda **por
impresora** en el servidor (`testTemplate`), con memoria local de respaldo:

| Opción | Valores | Por defecto |
| --- | --- | --- |
| Tipo | los siete de arriba | Prueba corta |
| Ancho | 58 u 80 mm | el de la impresora |
| Fecha y hora en la corta | sí / no | no |
| Corte | Completo · Parcial · Avanza + completo · Avanza + parcial | Completo |
| Copias | 1 a 5 | las de la impresora |

Regla «último usado = predeterminado»: la plantilla con la que se imprimió queda
como la próxima.

### El QR de la prueba

Abre `/prueba?d=<destino>&v=<validación>&f=<fecha>&t=<tipo>`. La página **no
consulta la base**: todo viaja en la URL, así se verifica con cualquier teléfono
y sin sesión. Lo que llega por URL se recorta (destino 80, validación 24, fecha
40, tipo 32 caracteres) porque es entrada de terceros. El QR **nunca lleva el
sufijo**.

### Cómo probar de punta a punta

1. **Impresoras → Imprimir prueba → Prueba corta.** La app muestra la validación.
2. La fila pasa a `Pendiente` → `Aceptado` cuando el puente la imprime.
3. Mirar el papel y escribir el número de después del guion.
4. La fila queda «✓ en papel». Si no salió papel, **no confirmar**: revisar la
   impresora y usar Diagnóstico.
5. Repetir desde **otro dispositivo fuera de la red del local** (celular con
   datos): es la prueba real de la impresión remota.
6. Para un modelo nuevo, correr **Prueba de corte** y **Caracteres y formato** y
   guardar en la plantilla el corte que funcionó.

Además, el agente corre un **autotest de alcance** al arrancar (abre la conexión
sin imprimir) y lo publica en `/health`: separa «la impresora no responde» de
«el sistema no deja salir al agente».

### Pruebas automáticas

| Qué | Dónde en MobOS | Qué cubre |
| --- | --- | --- |
| Bytes del ticket | `src/lib/printing/*.test.js` (`escpos`, `tickets`, `plantillaPrueba`, `qr`, `ruteo`, `puentes`, `transporte`) | Diseño, plantilla, camino local/remoto, etiquetas de transporte. |
| Agente | `print-agent/test/` | Cola, reintentos, estado incierto, backoff, vinculación, transportes con dobles. |
| Servidor | `backend/tests/print-bridge.test.ts`, `print-bridge-http.mjs`, `print-metrics.test.ts` | Código de vinculación, lease, reencolado, hash del sufijo, topes. |
| Punta a punta | `e2e/impresion-remota.spec.js`, `impresion-pro.spec.js`, `impresion-plantilla.spec.js` | Encolar, reclamar, confirmar con el número secreto, cancelar, dos sucursales con su puente. |
| Papel real | `docs/IMPRESION-PRUEBA-FISICA.md` + `docs/qa/impresion-fisica/` | Checklist en el local y tickets esperados para comparar. |

En las pruebas automáticas la validación se puede **fijar** (`validacionFija`)
para que el ticket sea reproducible; el sufijo sigue siendo al azar y el test lo
lee del resultado del generador, nunca de la respuesta del servidor.

---

## 10. Qué ve el usuario en cada estado

| Estado | Texto para la persona | Qué puede hacer |
| --- | --- | --- |
| Pendiente | «En cola: el puente todavía no lo tomó.» | Esperar o cancelar (admin). |
| Reclamado | «Imprimiendo…» | Esperar. |
| Aceptado | «Enviado a la impresora. ¿Salió el papel?» | Escribir el número secreto. |
| Confirmado | «✓ En papel» | Nada. |
| Incierto | «No sabemos si salió. Revisá la impresora antes de repetir.» | Reimprimir a mano. |
| Fallido | «No se pudo imprimir» + causa | Revisar la impresora y reintentar. |
| Cancelado | «Cancelado: no va a salir.» | Nada. |

Auditoría: altas y cambios de impresoras y puentes, vinculaciones (también las
fallidas) y cada paso de cada trabajo, con el usuario real.

---

## 11. Orden para llevarlo a otra app

1. **Tablas** puente, impresora y trabajo (§3).
2. **Vinculación:** alta de puente, código, canje por token (§5, reglas 1–3).
3. **Cola remota:** encolar con sesión, reclamar con lease, reportar resultado
   (§4 y §5, reglas 7–10).
4. **Agente mínimo:** sondeo + un transporte (LAN/WiFi, que cubre la mayoría).
5. **Pantallas:** Impresoras y Puentes primero; después Cola e historial.
6. **Confirmación en papel** con la prueba y su código (§9) y anti-duplicados
   (§5, reglas 11–13).
7. **Instalador** con checksum y servicio de arranque.
8. **Más transportes** según haga falta: cola del sistema, USB, Bluetooth/serial.
9. **Ruteo por sucursal**, diagnóstico y métricas.

Los pasos 1 a 5 ya dan impresión remota funcionando.

---

## 12. Lo que hoy no cubre MobOS

- **Bluetooth y serial directos:** no hay transporte propio. Hoy una impresora
  Bluetooth solo funciona si el sistema la tiene instalada como cola.
- **Agente en Windows y Linux:** el instalador, el servicio y el diagnóstico de
  red están hechos para macOS.
- **USB directo:** implementado y empaquetado, sin prueba física todavía.
- **Celular como puente:** no existe; siempre hace falta una computadora
  encendida en el local.

Documentos de detalle en este repo: `docs/IMPRESION.md` (reglas completas),
`docs/IMPRESION-INSTALADOR.md` (paquete y checksum), `docs/IMPRESION-PRUEBA-FISICA.md`
(checklist en el local), `docs/IMPRESION-17-LAUNCHD.md` (permiso de red en
macOS), `print-agent/README.md` y `print-agent/USB-DIRECTO.md`.
