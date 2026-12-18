import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { fechaHora } from '@/utils/fecha'
import { serialEnmascarado } from '@/utils/serial'
import { qrDataUrl } from '@/lib/qr'
import { Aviso, Badge, Button, Input, Label, MoneyInput, Select, Skeleton, Textarea, useToast } from '@/components/ui'
import ModeloCatalogoField from '@/components/shared/ModeloCatalogoField'
import CampoVarianteCatalogo from '@/components/shared/CampoVarianteCatalogo'
import { Modal } from '@/components/shared/popupKit'
import VentanaDetalle from '@/components/shared/VentanaDetalle'
import Icon from '@/components/shared/Icon'
import { copiarAlPortapapeles } from '@/utils/portapapeles'
import AttachmentInput from '@/components/shared/AttachmentInput'
import Avatar from '@/components/shared/Avatar'
import MedidorBateria from '@/components/shared/MedidorBateria'
import { proveedorParaFicha } from '@/lib/proveedorIdentidad'
import MenuSecundario from '@/components/shared/MenuSecundario'
import { CampoFicha, InsigniaProveedor, TarjetaFicha } from '@/components/inventory/FichaUnidadBloques'
import CurrencySelect from '@/components/shared/CurrencySelect'
import AutorizacionBloque from '@/components/ventas/venta/AutorizacionBloque'
import JsBarcode from 'jsbarcode'
import { qrUnidad } from '@/lib/printing/qr'
import { api, apiFetch } from '@/lib/api/client'
import { conciliarDemoImei, consultasDemoImei, postDemoImei, saldoDemoImei, validarImeiDemo } from '@/lib/demoImei'
import { ejecutarConsultaCompleta, validarImeiConsulta } from '@/lib/imeiConsulta'
import { getDemoServicio } from '@/lib/demoServicio'
import { COSMETICOS, estadoInspeccion, INSPECCION_ESTADOS, INSPECCION_ITEMS, resumenVerificacion } from '@/lib/phonecheck'
import { resources } from '@/lib/api'
import { useSesion } from '@/lib/sesion'
import { cotizacionFx } from '@/lib/fx'
import { etiquetaOrigen as etiquetaCotizacionOrigen, origenAutomatico, origenManual } from '@/utils/cotizacion'
import { gs } from '@/utils/calculos'
import { montoTexto } from '@/utils/moneda'
import { colorCondicionUnidad, estadoInventario, etiquetaCondicionUnidad, sinCostoUnitario } from '@/utils/inventario'
import { ROTULO_SECCION } from '@/components/shared/tabla'
import { temaV2Activo } from '@/lib/temaV2'
import { cn } from '@/lib/utils'
import { Checkbox, etiquetaEnvio, etiquetaMetodoEnvio, etiquetaNecesidad, etiquetaOrigen } from 'owncoding-ui'
import { esProductoApple } from '@/lib/appleInventory'
import { listVentas } from '@/lib/storage'
import { historiaUnidadDemo, margenUnidadDemo } from '@/lib/demo/historiaStock'

const EVENT_LABEL = { audit: 'Auditoría', transfer: 'Traslado', comment: 'Comentario', sale: 'Venta', imei: 'Consulta IMEI', repair: 'Reparación' }
// #233: aclaración que acompaña toda conciliación (el panel del proveedor no
// certifica el estado global del equipo con esos dos indicadores).

const money = (value, currency) => {
  const amount = Number(value)
  if (!Number.isFinite(amount) || amount <= 0) return '—'
  return montoTexto(amount, currency)
}
function relativeDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const hora = date.toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' })
  if (date.toDateString() === new Date().toDateString()) return `Hoy ${hora}`
  return `${date.toLocaleDateString('es-PY', { day: '2-digit', month: 'short' })} ${hora}`
}

// Miniatura de foto de comentario descargada con la sesión activa.
function FotoMini({ unitId, commentId, photo }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let active = true; let objectUrl = ''
    apiFetch(`/api/inventory-units/${encodeURIComponent(unitId)}/comments/${encodeURIComponent(commentId)}/photos/${encodeURIComponent(photo.id)}`)
      .then(response => { if (!response.ok) throw new Error('sin foto'); return response.blob() })
      .then(blob => { if (!active) return; objectUrl = URL.createObjectURL(blob); setUrl(objectUrl) })
      .catch(() => {})
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [unitId, commentId, photo.id])
  if (photo.mimeType === 'application/pdf') return <button type="button" className="flex items-center gap-1.5 rounded-lg border border-ink-600 px-2 py-1.5 text-xs text-fono-light" onClick={() => url && window.open(url, '_blank')}><Icon name="report" className="h-3.5 w-3.5" /> {photo.fileName}</button>
  if (!url) return <Skeleton className="h-16 w-16 rounded-lg bg-ink-700" />
  return <button type="button" onClick={() => window.open(url, '_blank')} className="overflow-hidden rounded-lg border border-ink-600 transition hover:border-fono"><img src={url} alt={photo.fileName} className="h-16 w-16 object-cover" /></button>
}

// Detalle premium de una unidad de inventario: ficha completa, acciones y
// cronología con comentarios y fotos (misma experiencia que los pedidos).
export default function UnidadDetalle({ unit, busy, canManage, locations = [], onClose, onChanged, onSell, onReserve, onVerify, onArrive, onLabel, onInforme, onCertificado, onConstancia, onRelease, onAdjust, onRemove, onMove, unidades = [], onNavegar }) {
  const toast = useToast()
  const { esDemo, sesion } = useSesion()
  // #233: la conciliación de una consulta IMEI es una acción auditada de
  // administración/gerencia (el backend valida el rol igual).
  const puedeConciliar = Boolean(sesion?.esPropietario || ['ADMIN', 'GERENTE'].includes(sesion?.rol))
  // #193/#200: modo del adaptador visible ANTES de confirmar (real: simulado o vivo).
  const [imeiModo, setImeiModo] = useState('simulado')
  // Créditos de verificación (docs/IMEI-CREDITOS.md): solo «cuántas quedan»; sin precios ni compra.
  const [imeiSaldo, setImeiSaldo] = useState(null)
  useEffect(() => {
    let activo = true
    const lectura = esDemo ? Promise.resolve({ creditos: { saldo: saldoDemoImei() } }) : api.get('/api/imei')
    lectura.then(datos => { if (!activo) return; if (datos?.modo) setImeiModo(datos.modo); if (Number.isFinite(datos?.creditos?.saldo)) setImeiSaldo(datos.creditos.saldo) }).catch(() => {})
    return () => { activo = false }
  }, [esDemo])
  const sinVerificaciones = imeiSaldo !== null && imeiSaldo <= 0
  const textoVerificaciones = n => `${n} ${n === 1 ? 'verificación' : 'verificaciones'}`
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [comentario, setComentario] = useState('')
  const [adjunto, setAdjunto] = useState(null)
  const [subiendo, setSubiendo] = useState(false)
  const fileRef = useRef(null)
  const [codigos, setCodigos] = useState(null)
  const [nota, setNota] = useState(unit.notes || '')
  const [guardandoNota, setGuardandoNota] = useState(false)
  // Retiro/ajuste con autorización para roles que no gestionan inventario:
  // se pide desde acá y, con una aprobada, se ejecuta sobre la unidad.
  const [authStock, setAuthStock] = useState(null)
  const [authStockVersion, setAuthStockVersion] = useState(0)
  const [stockAction, setStockAction] = useState(null)
  const [stockMotivo, setStockMotivo] = useState('')
  const [stockError, setStockError] = useState('')
  const [stockBusy, setStockBusy] = useState(false)
  // Edición en línea por campo (#400): borradores de cada editor y guardado común.
  const [bateria, setBateria] = useState({ pct: '', ciclos: '' })
  const [compra, setCompra] = useState('')
  const [garantiaMes, setGarantiaMes] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [confirmarCatalogo, setConfirmarCatalogo] = useState(false)
  const [variante, setVariante] = useState({ model: '', capacity: '', color: '' })
  const [guardandoCampo, setGuardandoCampo] = useState(false)
  const [consignador, setConsignador] = useState(unit.consignorName || '')
  const [consignadorTel, setConsignadorTel] = useState(unit.consignorPhone || '')
  const [consignadorMonto, setConsignadorMonto] = useState(unit.consignorPyg === null || unit.consignorPyg === undefined ? '' : String(unit.consignorPyg))
  const [guardandoConsignacion, setGuardandoConsignacion] = useState(false)
  // Costo del equipo: se puede cargar al recibir o completar después. En
  // moneda extranjera se guarda el monto original y su cotización; el total en
  // guaraníes lo calcula el backend.
  const costoInicial = () => ({ currency: unit.costCurrency || 'PYG', monto: unit.originalCost !== null && unit.originalCost !== undefined ? String(unit.originalCost) : unit.costPyg !== null && unit.costPyg !== undefined ? String(unit.costPyg) : '', rate: unit.exchangeRatePyg !== null && unit.exchangeRatePyg !== undefined ? String(unit.exchangeRatePyg) : '' })
  const [costo, setCosto] = useState(costoInicial)
  const [origenCotizacion, setOrigenCotizacion] = useState(null)
  const [guardandoCosto, setGuardandoCosto] = useState(false)
  // #240 PhoneCheck
  const [inspeccion, setInspeccion] = useState(() => ({ items: unit.inspection?.items || {}, cosmetico: unit.inspection?.cosmetico || '', nota: unit.inspection?.nota || '', bateriaPct: unit.inspection?.bateriaPct ?? (unit.batteryHealth ?? ''), bateriaCiclos: unit.inspection?.bateriaCiclos ?? '', repuestosNoOem: unit.inspection?.repuestosNoOem || '', costoRepuestosPyg: unit.inspection?.costoRepuestosPyg ?? '', repuestosNoOemNota: unit.inspection?.repuestosNoOemNota || '' }))
  const [guardandoInspeccion, setGuardandoInspeccion] = useState(false)
  // #240: reparación del taller que se está pasando al costo real del equipo.
  const [aplicandoReparacion, setAplicandoReparacion] = useState(null)
  // #241 paso 6: el grado oficial es el que quedó guardado en la unidad y la
  // última verificación real del serial alimenta los chips de locks (fuente/hora).
  const [inspeccionOficial, setInspeccionOficial] = useState(unit.inspection || null)
  const [verificacion, setVerificacion] = useState(null)
  const [margen, setMargen] = useState(null)
  // #278 (F4 de #250): la cadena del Centro de Abastecimiento de esta unidad
  // (necesidad → compra → lote → stock). La API exige `stock:manage`; en demo
  // no aplica y la sección no se muestra.
  const [cadena, setCadena] = useState(null)
  const [cadenaCargando, setCadenaCargando] = useState(false)
  // #240: evidencia (foto) de repuestos no-OEM: se adjunta como comentario de la unidad.
  const [repuestosEvidencia, setRepuestosEvidencia] = useState(null)
  const [subiendoEvidencia, setSubiendoEvidencia] = useState(false)
  const repuestosEvidenciaRef = useRef(null)
  // Consulta de IMEI (#193/#200): precheck con costo visible, confirmación
  // explícita y resultado auditado. En demo solo SIMULA (sin llamadas).
  const [imeiFase, setImeiFase] = useState(null)
  const [imeiDatos, setImeiDatos] = useState(null)
  const [imeiError, setImeiError] = useState('')
  const [imeiBusy, setImeiBusy] = useState(false)
  const imeiRequestId = useRef(null)
  // #233: pantalla mínima de consultas IMEI con conciliación auditada (admin).
  const [consultasOpen, setConsultasOpen] = useState(false)
  const [consultasImei, setConsultasImei] = useState('')
  const [consultasFilas, setConsultasFilas] = useState([])
  const [consultaBusy, setConsultaBusy] = useState(false)
  const [consultaError, setConsultaError] = useState('')
  const [conciliando, setConciliando] = useState(null)
  useEffect(() => { setCosto(costoInicial()) }, [unit.costPyg, unit.originalCost, unit.costCurrency, unit.exchangeRatePyg]) // eslint-disable-line react-hooks/exhaustive-deps

  const load = useCallback(async () => {
    if (!canManage) { setLoading(false); return }
    setLoading(true); setError('')
    try {
      // #227: en demo la cronología sale de la propia unidad (sin API).
      // #240: historial del serial: verificaciones/movimientos + consultas IMEI + reparaciones.
      const consultasDemo = esDemo ? consultasDemoImei(unit.serial).map(consulta => ({ id: consulta.id, type: 'imei', label: 'Consulta IMEI', createdAt: consulta.requestedAt, user: consulta.verificador ? { id: consulta.verificador.id, name: consulta.verificador.nombre } : null, detail: `${consulta.serviceName} · ${consulta.etiqueta}` })) : []
      const reparacionesDemo = esDemo ? (getDemoServicio().rows || []).filter(fila => String(fila.serial || '').toUpperCase() === String(unit.serial || '').toUpperCase()).map(fila => ({ id: fila.id, type: 'repair', label: `Reparación ${fila.serviceNumber || ''}`.trim(), createdAt: fila.receivedAt || fila.createdAt, user: fila.technicianName ? { id: '', name: fila.technicianName } : null, detail: `${fila.device || 'Equipo'} · ${fila.status}`, costPyg: fila.costPyg, serviceNumber: fila.serviceNumber, status: fila.status, repairsAppliedAt: null })) : []
      // Los eventos del demo usan `at`/`title`; la cronología de la cuenta real usa `createdAt`/`label`.
      // Historia rica del IMEI (compra, ingreso, verificación, reservas, traslados, venta con su pedido real); lo registrado a mano en la pestaña se suma.
      const eventosDemo = esDemo ? [...historiaUnidadDemo(unit, { ventas: listVentas() }), ...(unit.events || []).filter(evento => evento.type !== 'sale').map(evento => ({ ...evento, label: evento.label || evento.title, createdAt: evento.createdAt || evento.at }))] : []
      const payload = esDemo
        ? { events: [...eventosDemo, ...consultasDemo, ...reparacionesDemo].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()) }
        : await api.get(`/api/inventory-units/${encodeURIComponent(unit.id)}/history`)
      setEvents(payload?.events || [])
      setMargen(esDemo ? margenUnidadDemo(unit, { ventas: listVentas() }) : (payload?.margen || null))
      // #241 paso 6: la última consulta IMEI guardada del serial (o la del demo)
      // deja los locks reales con su fuente y hora sin repetir la consulta.
      setVerificacion(esDemo ? (consultasDemoImei(unit.serial)[0] || null) : (payload?.verificacion || null))
    } catch (cause) { setError(cause?.message || 'No se pudo cargar la cronología.') } finally { setLoading(false) }
  }, [unit.id, canManage]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [load])
  useEffect(() => { setNota(unit.notes || '') }, [unit.notes])
  useEffect(() => { setInspeccionOficial(unit.inspection || null) }, [unit.id, unit.inspection])

  // QR y código de barras de esta unidad (se generan al abrir el detalle). El
  // QR abre la unidad en la app; el código de barras conserva `MOBOS:<serial>`
  // para el escáner del local.
  useEffect(() => {
    let active = true
    const code = "MOBOS:" + unit.serial
    const enlace = qrUnidad(unit.serial)
    ;(async () => {
      try {
        const qr = enlace ? await qrDataUrl(enlace, { margen: 0 }) : ''
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        JsBarcode(svg, code, { format: 'CODE128', displayValue: false, width: 2, height: 54, margin: 0 })
        if (active) setCodigos({ qr, barcode: svg.outerHTML })
      } catch { if (active) setCodigos(null) }
    })()
    return () => { active = false }
  }, [unit.serial])

  // #278: historial del serial en la cadena (se relee al cambiar la unidad).
  // Sin datos devuelve el bloque mínimo («en stock») y se anuncia el camino
  // directo; un error no rompe la ficha (la sección simplemente no se muestra).
  useEffect(() => {
    if (esDemo || !canManage || !unit?.serial) return undefined
    let activo = true
    setCadena(null)
    setCadenaCargando(true)
    resources.supplySerials.get(unit.serial)
      .then((datos) => { if (activo) setCadena(datos) })
      .catch(() => { if (activo) setCadena(null) })
      .finally(() => { if (activo) setCadenaCargando(false) })
    return () => { activo = false }
  }, [esDemo, canManage, unit?.serial])

  async function guardarNota() {
    if (guardandoNota) return
    setGuardandoNota(true)
    try {
      await api.patch('/api/inventory-units', { id: unit.id, action: 'details', notes: nota.trim() })
      toast.success('Nota guardada.')
      onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo guardar la nota.'); throw cause } finally { setGuardandoNota(false) }
  }

  async function guardarDetalles(parche, exito) {
    if (guardandoCampo) return
    setGuardandoCampo(true)
    try {
      await api.patch('/api/inventory-units', { id: unit.id, action: 'details', ...parche })
      toast.success(exito)
      onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo guardar el cambio.'); throw cause } finally { setGuardandoCampo(false) }
  }

  async function guardarVariante() {
    if (guardandoCampo) return
    if (!confirmarCatalogo || esDemo) { toast.error('Confirmá el alcance del cambio de catálogo.'); throw new Error('Confirmá el alcance del cambio de catálogo.') }
    setGuardandoCampo(true)
    try {
      await api.patch('/api/inventory-units', { id: unit.id, action: 'variant', variantScope: 'PRODUCT', ...variante })
      toast.success('Variante del catálogo guardada y auditada.')
      onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo guardar la variante.'); throw cause } finally { setGuardandoCampo(false) }
  }

  async function cambiarMonedaCosto(moneda) {
    setCosto(current => ({ ...current, currency: moneda }))
    if (moneda !== 'PYG' && !String(costo.rate || '').trim()) {
      const info = await cotizacionFx({ purpose: 'costs', currency: moneda })
      // Nunca pisa una cotización que la persona escribió mientras la consulta estaba en vuelo.
      if (info) {
        setCosto(current => (String(current.rate || '').trim() ? current : { ...current, rate: String(info.rate) }))
        setOrigenCotizacion(actual => (actual ? actual : origenAutomatico(info)))
      }
    }
  }

  async function guardarCosto() {
    if (guardandoCosto) return
    setGuardandoCosto(true)
    try {
      const monto = String(costo.monto || '').trim()
      const payload = costo.currency === 'PYG'
        ? { costPyg: monto ? Number(monto) : null }
        : { originalCost: monto ? Number(monto) : null, ...(String(costo.rate || '').trim() ? { exchangeRatePyg: Number(costo.rate) } : {}) }
      await api.patch('/api/inventory-units', { id: unit.id, action: 'details', costCurrency: monto ? costo.currency : 'PYG', ...payload })
      toast.success(monto ? 'Costo guardado.' : 'Costo quitado: queda pendiente.')
      await load(); onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo guardar el costo.'); throw cause } finally { setGuardandoCosto(false) }
  }

  async function subirEvidenciaRepuestos() {
    if (subiendoEvidencia || !repuestosEvidencia) return
    if (esDemo) { toast.error('En el demo no se suben archivos: queda la nota.'); return }
    setSubiendoEvidencia(true)
    try {
      const form = new FormData()
      form.append('body', `Evidencia de repuestos no-OEM${inspeccion.repuestosNoOem ? `: ${inspeccion.repuestosNoOem}` : ''}${inspeccion.repuestosNoOemNota ? ` — ${inspeccion.repuestosNoOemNota}` : ''}`)
      form.append('file', repuestosEvidencia)
      await api.post(`/api/inventory-units/${encodeURIComponent(unit.id)}/comments`, form)
      toast.success('Evidencia adjuntada a la cronología.')
      setRepuestosEvidencia(null)
      if (repuestosEvidenciaRef.current) repuestosEvidenciaRef.current.value = ''
      await load(); onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo adjuntar la evidencia.') } finally { setSubiendoEvidencia(false) }
  }

  // #240 · repuestos no-OEM: pasa el costo de una reparación del taller al
  // costo real de la unidad (base de ganancia y seguro). La orden queda
  // vinculada y no se aplica dos veces; en la demo se simula en el navegador.
  async function aplicarReparacion(reparacion) {
    if (aplicandoReparacion) return
    const monto = Number(reparacion?.costPyg) || 0
    if (!reparacion?.id || monto <= 0) { toast.error('La orden no tiene costo cargado.'); return }
    setAplicandoReparacion(reparacion.id)
    try {
      if (esDemo) {
        const ahora = new Date().toISOString()
        setEvents(actuales => actuales.map(evento => evento.id === reparacion.id ? { ...evento, repairsAppliedAt: ahora } : evento))
        setInspeccion(actual => ({ ...actual, costoRepuestosPyg: Number(actual.costoRepuestosPyg || 0) + monto, repuestosNoOem: [actual.repuestosNoOem, [reparacion.serviceNumber, unit.product?.name].filter(Boolean).join(' · ')].filter(Boolean).join('\n') }))
        toast.success('Costo aplicado al equipo (demo).')
        return
      }
      const resultado = await api.post(`/api/inventory-units/${encodeURIComponent(unit.id)}/repairs`, { serviceOrderId: reparacion.id })
      setInspeccion(actual => ({ ...actual, costoRepuestosPyg: resultado?.costoRepuestosPyg ?? actual.costoRepuestosPyg }))
      toast.success(`Reparación aplicada: ${gs(monto)} suman al costo real del equipo.`)
      await load(); onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo aplicar la reparación.') } finally { setAplicandoReparacion(null) }
  }

  async function buscarConsultasImei(event) {
    event.preventDefault()
    // #233/#219: en la demo los seriales son ficticios (AUR…, 16 caracteres);
    // en la cuenta real el IMEI es de 15 dígitos.
    const validacion = esDemo ? validarImeiDemo(consultasImei) : validarImeiConsulta(consultasImei)
    if (!validacion.ok) { setConsultaError(validacion.error); return }
    const imei = validacion.imei
    setConsultaBusy(true); setConsultaError('')
    try {
      const filas = esDemo ? consultasDemoImei(imei) : await api.get(`/api/imei?imei=${encodeURIComponent(imei)}`).then(datos => datos?.consultas || [])
      setConsultasFilas(filas)
      if (!filas.length) setConsultaError('No hay consultas registradas para ese IMEI.')
    } catch (cause) { setConsultaError(cause?.message || 'No se pudieron cargar las consultas.') } finally { setConsultaBusy(false) }
  }
  // #233: abre el modal de conciliación con los datos del panel ya cargados y
  // la aclaración obligatoria en la nota (iCloud/US Block clean no son blacklist).
  function abrirConciliacion(fila) {
    setConsultaError('')
    setConciliando({ ...fila, note: '' })
  }
  // El inquilino solo reporta el problema; la plataforma decide el reembolso.
  async function guardarConciliacion(event) {
    event.preventDefault()
    if (!conciliando) return
    if (!conciliando.note.trim()) { setConsultaError('Contanos qué pasó con la consulta.'); return }
    setConsultaBusy(true); setConsultaError('')
    try {
      const cuerpo = { action: 'reportar', ...(conciliando.requestId ? { requestId: conciliando.requestId } : { id: conciliando.id }), note: conciliando.note }
      const actualizada = esDemo ? conciliarDemoImei(cuerpo) : await api.post('/api/imei', cuerpo)
      setConsultasFilas(filas => filas.map(fila => (fila.id === actualizada.id ? { ...fila, ...actualizada } : fila)))
      setConciliando(null)
      toast.success('Problema reportado. Lo revisamos y te avisamos.')
    } catch (cause) { setConsultaError(cause?.message || 'No se pudo reportar el problema.') } finally { setConsultaBusy(false) }
  }

  // Precheck: valida el IMEI y muestra servicio, campos y COSTO antes de ejecutar.
  async function imeiPrecheck() {
    if (imeiBusy) return false
    if (!esDemo) {
      const validacion = validarImeiConsulta(unit.serial)
      if (!validacion.ok) { setImeiError(validacion.error); setImeiDatos(null); setImeiFase(null); return false }
    }
    setImeiBusy(true); setImeiError(''); setImeiDatos(null); setImeiFase(null)
    imeiRequestId.current = null
    try {
      // #219: en demo el flujo es funcional contra el mock del backend.
      const datos = esDemo
        ? await postDemoImei({ action: 'precheck', imei: unit.serial, servicio: 'APPLE_BASIC' })
        : await api.post('/api/imei', { action: 'precheck', imei: unit.serial, servicio: 'APPLE_BASIC' })
      if (datos?.modo) setImeiModo(datos.modo)
      if (Number.isFinite(datos?.saldo)) setImeiSaldo(datos.saldo)
      setImeiDatos(datos)
      setImeiFase('precheck')
      return true
    } catch (cause) {
      setImeiError(cause?.status === 403 ? 'Pedile a administración que habilite la consulta de IMEI.' : (cause?.message || 'No se pudo preparar la consulta.'))
      return false
    } finally { setImeiBusy(false) }
  }

  // Confirmación explícita: un requestId por intento evita dobles cobros.
  async function imeiConfirmar() {
    if (imeiBusy) return false
    if (!esDemo) {
      const validacion = validarImeiConsulta(unit.serial)
      if (!validacion.ok) { setImeiError(validacion.error); setImeiDatos(null); setImeiFase(null); return false }
    }
    if (!imeiRequestId.current) imeiRequestId.current = globalThis.crypto?.randomUUID?.() || `imei-${unit.id}-${Date.now()}`
    setImeiBusy(true); setImeiError('')
    try {
      setImeiDatos(esDemo
        ? await postDemoImei({ action: 'checks', imei: unit.serial, servicio: 'APPLE_BASIC', confirm: true, requestId: imeiRequestId.current })
        : await api.post('/api/imei', { action: 'checks', imei: unit.serial, servicio: 'APPLE_BASIC', confirm: true, requestId: imeiRequestId.current }))
      setImeiFase('resultado')
      const restantes = esDemo ? saldoDemoImei() : (await api.get('/api/imei').then(datos => datos?.creditos?.saldo).catch(() => null))
      if (Number.isFinite(restantes)) setImeiSaldo(restantes)
      return true
    } catch (cause) {
      if (cause?.status === 402) setImeiSaldo(0)
      setImeiError(cause?.status === 402 ? 'No disponible en tu cuenta.' : (cause?.message || 'No se pudo consultar el IMEI.'))
      return false
    } finally { setImeiBusy(false) }
  }

  // Equipo de un tercero: la tienda lo vende y le paga el monto acordado.
  async function guardarConsignacion() {    if (guardandoConsignacion) return
    setGuardandoConsignacion(true)
    try {
      await api.patch('/api/inventory-units', { id: unit.id, action: 'details', consignorName: consignador.trim(), consignorPhone: consignadorTel.trim(), consignorPyg: consignadorMonto.trim() === '' ? null : Number(consignadorMonto) })
      toast.success(consignador.trim() ? 'Consignación guardada.' : 'Consignación quitada.')
      onChanged?.()
    } catch (cause) { toast.error(cause?.message || 'No se pudo guardar la consignación.') } finally { setGuardandoConsignacion(false) }
  }

  const verifier = unit.lastVerifiedBy?.name || (unit.verifiedByCode === 'VPE' ? 'Edgar' : unit.verifiedByCode === 'VPM' ? 'Matheo' : unit.verifiedByCode) || ''
  const verificador = verifier ? (unit.lastVerifiedBy?.id ? unit.lastVerifiedBy : { name: verifier }) : null
  // Antigüedad del stock: desde el ingreso de la unidad.
  const ingreso = unit.createdAt ? new Date(unit.createdAt) : null
  const diasEnStock = ingreso ? Math.max(0, Math.floor((Date.now() - ingreso.getTime()) / 86400000)) : null

  async function enviarComentario(event) {
    event.preventDefault()
    if (subiendo || (!comentario.trim() && !adjunto)) return
    setSubiendo(true); setError('')
    try {
      const form = new FormData()
      if (comentario.trim()) form.append('body', comentario.trim())
      if (adjunto) form.append('file', adjunto)
      await api.post(`/api/inventory-units/${encodeURIComponent(unit.id)}/comments`, form)
      setComentario(''); setAdjunto(null); if (fileRef.current) fileRef.current.value = ''
      await load(); onChanged?.()
    } catch (cause) { setError(cause?.message || 'No se pudo guardar el comentario.') } finally { setSubiendo(false) }
  }

  function ejecutar(accion) { accion?.(); onChanged?.() }

  function abrirStock(accion) {
    setStockMotivo('')
    setStockError('')
    setStockAction(accion)
  }

  // Sin autorización aprobada la acción se convierte en solicitud; con una
  // aprobada se ejecuta el retiro/ajuste y la autorización queda consumida.
  async function confirmarStock() {
    const motivo = stockMotivo.trim()
    if (motivo.length < 3) { setStockError('Indicá un motivo de al menos 3 caracteres.'); return }
    if (!stockAction) return
    setStockBusy(true); setStockError('')
    try {
      if (authStock) {
        await api.patch('/api/inventory-units', { id: unit.id, action: stockAction, reason: motivo, authorizationId: authStock.id })
        toast.success('Unidad actualizada con la autorización de gerencia.')
      } else {
        await api.post('/api/authorizations', { kind: 'STOCK_ADJUST', requestedValue: { unitId: unit.id, action: stockAction, reason: motivo } })
        toast.success('Solicitud enviada', 'Gerencia tiene que resolverla; después ejecutá la acción desde esta unidad.')
      }
      setStockAction(null)
      setStockMotivo('')
      setAuthStockVersion(v => v + 1)
      await load()
      onChanged?.()
    } catch (cause) {
      setStockError(cause?.message || 'No se pudo completar la operación.')
    } finally { setStockBusy(false) }
  }

  // Reparaciones del taller con este serial (#240): la cronología ya trae las
  // órdenes; acá se usan para ofrecer el vínculo de costo con la unidad.
  const reparaciones = events.filter(evento => evento.type === 'repair')

  const sigla = unit.location?.code || unit.location?.name || ''
  const ciclos = unit.batteryCycles ?? unit.inspection?.bateriaCiclos ?? null
  const garantia = unit.warrantyUntil ? new Date(unit.warrantyUntil) : null
  const garantiaTexto = garantia ? garantia.toLocaleDateString('es-PY', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''
  // Nombre real del proveedor: solo administración/gerencia (#400). El resto
  // recibe la sigla; nunca se muestra `supplierName` a otros roles aunque llegue.
  const { sigla: proveedorSigla, nombre: proveedorNombre, completo: proveedorCompleto } = proveedorParaFicha(unit, puedeConciliar)
  // Costo: solo si hay dato visible o quien gestiona puede completarlo (la API lo redacta según permiso).
  const muestraCosto = canManage || !sinCostoUnitario(unit)
  const indice = unidades.findIndex(item => item.id === unit.id)
  const anterior = indice > 0 ? unidades[indice - 1] : null
  const siguiente = indice >= 0 && indice < unidades.length - 1 ? unidades[indice + 1] : null
  const acciones = [
    { label: 'Etiqueta', icon: 'printer', onClick: () => onLabel(unit) },
    { label: 'Informe', icon: 'report', onClick: () => onInforme?.(unit) },
    { label: 'Certificado', icon: 'shield', onClick: () => onCertificado?.(unit) },
    { label: 'Constancia', icon: 'receipt', onClick: () => onConstancia?.(unit) },
    { separador: true },
    { label: unit.status === 'DEFECTIVE' ? 'Habilitar' : 'Enviar a revisión', icon: 'alert', disabled: busy || ['SOLD', 'RESERVED', 'IN_TRANSIT'].includes(unit.status), onClick: () => ejecutar(() => onAdjust(unit)) },
    { label: 'Dar de baja', icon: 'trash', disabled: busy || unit.status !== 'AVAILABLE', onClick: () => ejecutar(() => onRemove(unit)) },
  ]

  return (
    <VentanaDetalle open onClose={onClose} title={unit.product?.name || 'Unidad'} size="xl" className={cn(temaV2Activo() && 'tema-v2')}>
      <div className="space-y-4" data-testid="unidad-ficha">
        {/* Encabezado compacto: chips, IMEI con copiar y acciones */}
        <header className="rounded-2xl border border-ink-600 bg-gradient-to-br from-ink-800 to-ink-800/40 p-4" data-testid="unidad-encabezado">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <Badge color={colorCondicionUnidad(unit)} data-testid="unidad-condicion">{etiquetaCondicionUnidad(unit)}</Badge>
              <Badge data-testid="unidad-estado" color={estadoInventario(unit).tone}>{estadoInventario(unit).label}</Badge>
              {sigla && <Badge color="slate" data-testid="unidad-ubicacion-chip" title={unit.location?.name ? `Ubicación: ${unit.location.name}` : undefined}><Icon name="pin" className="mr-1 inline h-3 w-3" />{sigla}</Badge>}
              {unit.reservationCustomer && <Badge color="orange">Atajado por {unit.reservationCustomer}</Badge>}
            </div>
            {(onNavegar && (anterior || siguiente)) && (
              <div className="flex items-center gap-1" role="group" aria-label="Navegar entre unidades">
                <button type="button" disabled={!anterior} onClick={() => onNavegar(anterior)} aria-label="Unidad anterior" title="Unidad anterior" className="toque-44 rounded-lg border border-ink-600 p-1.5 text-mute transition hover:border-fono/40 hover:text-fore disabled:opacity-30"><Icon name="arrowLeft" className="h-4 w-4" /></button>
                <button type="button" disabled={!siguiente} onClick={() => onNavegar(siguiente)} aria-label="Unidad siguiente" title="Unidad siguiente" className="toque-44 rounded-lg border border-ink-600 p-1.5 text-mute transition hover:border-fono/40 hover:text-fore disabled:opacity-30"><Icon name="arrowRight" className="h-4 w-4" /></button>
              </div>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-mute">IMEI</span>
            <span className="font-mono text-sm font-bold tracking-wide" data-testid="unidad-imei">{unit.serial}</span>
            <button type="button" className="toque-44 rounded-md p-1 text-mute transition hover:bg-fore/5 hover:text-fore" title="Copiar IMEI/serial" aria-label="Copiar IMEI/serial" data-testid="unidad-imei-copiar" onClick={() => { copiarAlPortapapeles(unit.serial); toast.success('IMEI copiado.') }}><Icon name="copy" className="h-3.5 w-3.5" /></button>
            {/* #287: la unidad y su producto son el mismo objeto: se pasa a la
                ficha del producto sin cambiar de mundo mental. */}
            {!esDemo && (unit.productId || unit.product?.id) && (
              <Link
                to={`/productos?producto=${encodeURIComponent(unit.productId || unit.product.id)}${unit.product?.sku ? `&q=${encodeURIComponent(unit.product.sku)}` : ''}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink-600 px-2.5 py-1 text-[11px] font-semibold text-fono-light transition hover:border-fono/40"
                title="Abrir la ficha del producto en el catálogo"
              >
                <Icon name="phone" className="h-3.5 w-3.5" />Ver producto
              </Link>
            )}
            {unit.product?.sku && <span className="text-[11px] text-mute">{unit.product.sku}</span>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2" data-testid="unidad-acciones">
            {unit.status === 'AVAILABLE' && <Button disabled={busy} title="Cargar la venta de esta unidad" onClick={() => ejecutar(() => onSell(unit))}>Vender</Button>}
            {unit.status === 'AVAILABLE' && <Button variant="outline" disabled={busy} title="Apartar la unidad para un cliente" onClick={() => ejecutar(() => onReserve(unit))}>Reservar</Button>}
            {unit.status === 'IN_TRANSIT' && <Button disabled={busy} title="Confirmar la llegada de la unidad a esta sucursal" onClick={() => ejecutar(() => onArrive(unit))}>Recibir en sucursal</Button>}
            {unit.status === 'RESERVED' && <Button disabled={busy} title="Cerrar la venta de la unidad reservada" onClick={() => ejecutar(() => onSell(unit))}>Finalizar venta</Button>}
            {unit.status === 'RESERVED' && <Button variant="outline" disabled={busy} title="Soltar la reserva y dejar la unidad disponible" onClick={() => ejecutar(() => onRelease(unit.serial))}>Liberar reserva</Button>}
            {unit.status !== 'SOLD' && <Button variant="outline" disabled={busy} title="Registrar la verificación física ahora" onClick={() => ejecutar(() => onVerify(unit))}>✓ Verificado</Button>}
            <MenuSecundario acciones={acciones} direccion="abajo" />
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-start" data-testid="unidad-layout">
          <div className="min-w-0 space-y-4" data-testid="unidad-principal">
            {/* Datos: grilla densa de 2–3 columnas con edición por campo */}
            <TarjetaFicha titulo="Ficha del equipo">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 xl:grid-cols-3">
                {esProductoApple(unit.product || {}) && <CampoFicha etiqueta="Variante Apple" ayuda="Modelo, capacidad y color se comparten con el catálogo. Editar no altera stock ni historial." puedeEditar={!esDemo && canManage && unit.status !== 'SOLD'} guardando={guardandoCampo} testId="unidad-variante-apple"
                  onAbrir={() => { setConfirmarCatalogo(false); setVariante({ model: unit.product?.model || unit.product?.name || '', capacity: unit.product?.capacity || '', color: unit.product?.color || '' }) }}
                  onGuardar={guardarVariante}
                  editor={<div className="space-y-2"><p className="text-xs text-warn">Este cambio actualiza el catálogo de todas las unidades de este producto. No cambia IMEI, estado, stock ni comprobantes ya emitidos.</p><Checkbox label="Confirmo actualizar el catálogo para todas las unidades de este producto" checked={confirmarCatalogo} onChange={event => setConfirmarCatalogo(event.target.checked)} /><div className="grid gap-2 sm:grid-cols-3"><ModeloCatalogoField id="unidad-variante-modelo" ariaLabel="Modelo Apple" testId="unidad-variante-modelo" value={variante.model} onChange={model => setVariante(actual => ({ ...actual, model }))} placeholder="iPhone 15 Pro" /><CampoVarianteCatalogo campo="capacidad" ariaLabel="Capacidad Apple" modelo={variante.model} value={variante.capacity} onChange={capacity => setVariante(actual => ({ ...actual, capacity }))} placeholder="256GB" /><CampoVarianteCatalogo campo="color" ariaLabel="Color Apple" modelo={variante.model} value={variante.color} onChange={color => setVariante(actual => ({ ...actual, color }))} placeholder="Negro" /></div></div>}>
                  <span className="font-semibold">{[unit.product?.model, unit.product?.capacity, unit.product?.color].filter(Boolean).join(' · ') || unit.product?.name || 'Sin variante'}</span>
                </CampoFicha>}
                <CampoFicha etiqueta="Batería" ayuda="Salud de la batería informada al recibir la unidad y ciclos de carga" puedeEditar={canManage} guardando={guardandoCampo} testId="unidad-bateria"
                  onAbrir={() => setBateria({ pct: String(unit.batteryHealth ?? ''), ciclos: String(ciclos ?? '') })}
                  onGuardar={() => guardarDetalles({ batteryHealth: bateria.pct === '' ? null : Number(bateria.pct), batteryCycles: bateria.ciclos === '' ? null : Number(bateria.ciclos) }, 'Batería guardada.')}
                  editor={<div className="grid grid-cols-2 gap-2"><Input aria-label="Batería %" inputMode="numeric" maxLength={3} placeholder="%" value={bateria.pct} onChange={event => setBateria(actual => ({ ...actual, pct: event.target.value.replace(/\D/g, '') }))} /><Input aria-label="Ciclos de carga" inputMode="numeric" maxLength={4} placeholder="Ciclos" value={bateria.ciclos} onChange={event => setBateria(actual => ({ ...actual, ciclos: event.target.value.replace(/\D/g, '') }))} /></div>}>
                  <MedidorBateria porcentaje={unit.batteryHealth} ciclos={ciclos} variante="chip" className="text-sm" />{ciclos != null ? <span className="ml-1.5 text-xs font-normal text-mute">{ciclos} ciclos</span> : null}
                </CampoFicha>
                <CampoFicha etiqueta="Ingresó a stock">
                  {ingreso ? ingreso.toLocaleDateString('es-PY') : '—'}{diasEnStock != null ? <span className="ml-1.5 text-xs font-normal text-mute">{diasEnStock} {diasEnStock === 1 ? 'día' : 'días'}</span> : null}
                </CampoFicha>
                <CampoFicha etiqueta="Compra" puedeEditar={canManage} guardando={guardandoCampo} testId="unidad-compra"
                  onAbrir={() => setCompra(unit.purchasedAt ? new Date(unit.purchasedAt).toISOString().slice(0, 10) : '')}
                  onGuardar={() => guardarDetalles({ purchasedAt: compra || null }, 'Fecha de compra guardada.')}
                  editor={<Input type="date" aria-label="Fecha de compra" value={compra} onChange={event => setCompra(event.target.value)} />}>
                  {unit.purchasedAt ? new Date(unit.purchasedAt).toLocaleDateString('es-PY') : '—'}
                </CampoFicha>
                {muestraCosto && (
                  <CampoFicha etiqueta="Costo" puedeEditar guardando={guardandoCosto} testId="unidad-costo"
                    onAbrir={() => setCosto(costoInicial())}
                    onGuardar={guardarCosto}
                    editor={<div className="space-y-2">
                      <p className="text-[11px] text-mute">En guaraníes (sin decimales) o en otra moneda con la cotización del día. Vacío = pendiente; alimenta el costo de la venta y la ganancia.</p>
                      <div className="grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
                        <CurrencySelect aria-label="Moneda del costo" value={costo.currency} onChange={event => cambiarMonedaCosto(event.target.value)} />
                        <MoneyInput aria-label="Monto del costo" currency={costo.currency} value={costo.monto} onValueChange={value => setCosto(current => ({ ...current, monto: value === '' ? '' : String(value) }))} placeholder="Monto (vacío = pendiente)" />
                      </div>
                      {costo.currency !== 'PYG' && (
                        <div>
                          <Label htmlFor="unidad-costo-cotizacion">Cotización del {costo.currency} en Gs.</Label>
                          <MoneyInput id="unidad-costo-cotizacion" aria-label="Cotización" currency="USD" symbol="Gs." value={costo.rate} onValueChange={value => { setCosto(current => ({ ...current, rate: value === '' ? '' : String(value) })); setOrigenCotizacion(value === '' ? null : origenManual(sesion?.nombre)) }} placeholder="Ej. 7500" />
                          {origenCotizacion && <p className={`mt-1 text-xs ${origenCotizacion.stale ? 'text-warn' : 'text-mute'}`} data-testid="cotizacion-origen">{etiquetaCotizacionOrigen(origenCotizacion)}</p>}
                        </div>
                      )}
                      {costo.currency !== 'PYG' && costo.monto !== '' && Number(costo.rate) > 0 && <p className="text-xs text-mute">Costo en Gs: <b className="text-fore">{gs(Number(costo.monto) * Number(costo.rate))}</b></p>}
                    </div>}>
                    {sinCostoUnitario(unit) ? <span className="text-warn">Pendiente</span> : money(unit.originalCost, unit.costCurrency)}{!sinCostoUnitario(unit) && unit.costPyg && unit.costCurrency !== 'PYG' ? <span className="ml-1.5 text-xs font-normal text-mute">{money(unit.costPyg, 'PYG')}</span> : null}
                  </CampoFicha>
                )}
                {unit.reservedUntil && (
                  <CampoFicha etiqueta="Reserva" ancho><span className="text-reserved">{unit.reservationCustomer || 'Cliente'} · vence {new Date(unit.reservedUntil).toLocaleString('es-PY')}</span></CampoFicha>
                )}
                <CampoFicha etiqueta="Nota interna" ancho puedeEditar guardando={guardandoNota} testId="unidad-nota"
                  onAbrir={() => setNota(unit.notes || '')}
                  onGuardar={guardarNota}
                  editor={<Input aria-label="Nota interna de la unidad" maxLength={500} value={nota} onChange={event => setNota(event.target.value)} placeholder="Raya lateral, caja dañada, accesorio faltante…" />}>
                  {unit.notes ? <span className="font-normal text-fore/90">{unit.notes}</span> : <span className="font-normal text-mute">Sin nota</span>}
                </CampoFicha>
              </div>
            </TarjetaFicha>

            {/* Consignación de terceros: plegada; el resumen alcanza para el día a día */}
            <details className="group rounded-2xl border border-ink-600 p-4" data-testid="unidad-consignacion">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-2 gap-y-1 [&::-webkit-details-marker]:hidden">
                <span className={ROTULO_SECCION}>Consignación de terceros</span>
                <span className="flex min-w-0 items-center gap-2 text-xs text-mute"><span className="min-w-0 break-words">{unit.consignorName ? `${unit.consignorName}${unit.consignorPyg ? ` · a pagar ${money(unit.consignorPyg, 'PYG')}` : ''}` : 'Sin consignación'}</span><Icon name="chevron" className="h-4 w-4 shrink-0 transition group-open:rotate-180" /></span>
              </summary>
              <p className="mt-3 text-xs text-mute">Si el equipo no es de la tienda, cargá quién lo dejó y cuánto hay que pagarle al venderse. Al venderlo, ese monto se le paga al consignador y suma al costo real (ganancia y seguro).</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                <Input aria-label="Consignador" maxLength={160} value={consignador} onChange={event => setConsignador(event.target.value)} placeholder="Nombre de quien lo dejó" className="min-h-9" autoCapitalize="words" />
                <Input aria-label="Teléfono del consignador" maxLength={40} value={consignadorTel} onChange={event => setConsignadorTel(event.target.value)} placeholder="Teléfono" className="min-h-9" autoCapitalize="none" />
                <MoneyInput aria-label="Monto a pagar al consignador" title="Al venderse se le paga al consignador y suma al costo real del equipo para la ganancia y el seguro" value={consignadorMonto} onValueChange={value => setConsignadorMonto(value === '' ? '' : String(value))} placeholder="A pagar (Gs)" className="min-h-9" />
              </div>
              <div className="mt-2 flex justify-end">
                <Button type="button" variant="outline" disabled={guardandoConsignacion || (consignador.trim() === (unit.consignorName || '') && consignadorTel.trim() === (unit.consignorPhone || '') && consignadorMonto.trim() === (unit.consignorPyg === null || unit.consignorPyg === undefined ? '' : String(unit.consignorPyg)))} onClick={guardarConsignacion}>{guardandoConsignacion ? 'Guardando…' : 'Guardar consignación'}</Button>
              </div>
            </details>

        {/* #278: de dónde salió el equipo — necesidad → compra → lote → stock.
            Lo que guarda el Centro de Abastecimiento tiene que poder mostrarse. */}
        {!esDemo && canManage && (cadenaCargando || cadena) && (
          <section className="rounded-2xl border border-ink-600 p-4" data-testid="unidad-cadena">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={ROTULO_SECCION}>Cadena de abastecimiento</h3>
              {cadena && <Badge color={cadena.enStock ? 'green' : 'blue'}>{cadena.enStock ? 'En stock' : 'En la cadena'}</Badge>}
            </div>
            {cadenaCargando && !cadena ? <p className="mt-2 text-xs text-mute" role="status">Cargando la cadena…</p> : (
              <div className="mt-2 space-y-2 text-sm">
                {cadena?.necesidad && (
                  <div className="rounded-xl bg-ink-800/60 p-3">
                    <p className="text-xs text-mute">Necesidad · {etiquetaNecesidad(cadena.necesidad.estado)}</p>
                    <p className="mt-1 font-semibold">{etiquetaOrigen(cadena.necesidad.origen)}</p>
                    <p className="mt-0.5 text-xs text-mute">{[cadena.necesidad.destino ? `Destino ${cadena.necesidad.destino}` : '', cadena.necesidad.prometidaEl ? `Prometida ${fechaHora(cadena.necesidad.prometidaEl)}` : ''].filter(Boolean).join(' · ') || 'Sin destino ni fecha prometida'}</p>
                  </div>
                )}
                {cadena?.compra && (
                  <div className="rounded-xl bg-ink-800/60 p-3">
                    <p className="text-xs text-mute">Compra · {cadena.compra.estado}</p>
                    <p className="mt-1 font-semibold">{cadena.compra.code}{cadena.compra.proveedor ? ` · ${cadena.compra.proveedor}` : ''}</p>
                    <p className="mt-0.5 text-xs text-mute">{[cadena.compra.referencia ? `Ref. ${cadena.compra.referencia}` : '', cadena.compra.fecha ? fechaHora(cadena.compra.fecha) : ''].filter(Boolean).join(' · ') || 'Sin referencia ni fecha'}</p>
                  </div>
                )}
                {(cadena?.lotes || []).map((lote) => (
                  <div key={lote.envio} className="rounded-xl bg-ink-800/60 p-3">
                    <p className="text-xs text-mute">Lote · {etiquetaMetodoEnvio(lote.metodo)}</p>
                    <p className="mt-1 font-semibold">{lote.envio} · {etiquetaEnvio(lote.estado)}</p>
                    <p className="mt-0.5 text-xs text-mute">{[lote.origen && lote.destino ? `${lote.origen} → ${lote.destino}` : lote.origen || lote.destino, lote.salida ? `salió ${fechaHora(lote.salida)}` : '', lote.eta ? `ETA ${fechaHora(lote.eta)}` : '', lote.llegada ? `llegó ${fechaHora(lote.llegada)}` : ''].filter(Boolean).join(' · ')}</p>
                  </div>
                ))}
                {cadena && !cadena.necesidad && !cadena.compra && !(cadena.lotes || []).length && (
                  <p className="text-xs text-mute">Sin pasos del Centro de Abastecimiento: la unidad ingresó directo a stock.</p>
                )}
              </div>
            )}
          </section>
        )}

        {/* Consulta de IMEI (#193/#200): costo antes, confirmación explícita y fuente/hora */}
        <section className="rounded-2xl border border-ink-600 p-4" data-testid="detalle-unidad-imei">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={ROTULO_SECCION}>Consulta de IMEI</h3>
            <span className="flex items-center gap-2">{esDemo ? <Badge color="blue">Demo: simulado</Badge> : imeiModo === 'vivo' ? null : <Badge color="blue">SIMULADO</Badge>}{imeiSaldo !== null && <Badge color={sinVerificaciones ? 'orange' : 'slate'} data-testid="imei-saldo">{sinVerificaciones ? 'No disponible en tu cuenta' : `Te quedan ${textoVerificaciones(imeiSaldo)}`}</Badge>}{canManage && <Button type="button" variant="outline" className="px-2 text-xs" data-testid="imei-consultas-abrir" onClick={() => { setConsultasOpen(true); setConsultaError(''); setConsultasFilas([]); setConsultasImei(unit.serial || '') }}>Consultas IMEI</Button>}</span>
          </div>
          <p className="mt-1 text-xs text-mute">Estado del equipo en IMEIcheck (blacklist, Find My/iCloud, SIM lock, MDM, garantía). Cada consulta usa verificaciones de tu cuenta y queda auditada. Si no se puede verificar, se muestra como «No verificado», nunca «Limpio».</p>
          {!imeiFase && !imeiBusy && !sinVerificaciones && <Button type="button" variant="outline" className="mt-2" onClick={imeiPrecheck} data-testid="imei-precheck">Consultar IMEI</Button>}
          {!imeiFase && !imeiBusy && sinVerificaciones && <p className="mt-2 text-xs font-semibold text-warn" data-testid="imei-sin-verificaciones">No disponible en tu cuenta.</p>}
          {imeiBusy && <p className="mt-2 text-xs text-mute" role="status">Consultando…</p>}
          {imeiError && <Aviso tono="error" className="mt-2">{imeiError}</Aviso>}
          {imeiFase === 'precheck' && imeiDatos && (
            <div className="mt-2 rounded-xl border border-ink-600 bg-ink-800/40 p-3 text-sm">
              <p className="font-semibold text-fore">{`${imeiDatos.servicio?.nombre || 'Apple Basic'}${imeiDatos.simulado || imeiModo !== 'vivo' ? ' · SIMULADO · Sin cobro' : ''} · usa ${textoVerificaciones(imeiDatos.creditosRequeridos ?? 1)}`}</p>
              <p className="mt-0.5 text-xs text-mute" data-testid="imei-precheck-saldo">{imeiDatos.disponible === false ? 'No disponible en tu cuenta.' : `Te quedan ${textoVerificaciones(imeiDatos.saldo ?? imeiSaldo ?? 0)}`}</p>
              <p className="mt-1 text-xs text-mute">Campos: {(imeiDatos.servicio?.campos || []).join(' · ')}</p>
              {imeiDatos.advertencia && <p className="mt-1 text-xs text-warn">{imeiDatos.advertencia}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button type="button" disabled={imeiBusy || imeiDatos.disponible === false} onClick={imeiConfirmar} data-testid="imei-confirmar">{imeiDatos.simulado || imeiModo !== 'vivo' ? 'Confirmar consulta simulada (sin cobro)' : `Confirmar consulta (${textoVerificaciones(imeiDatos.creditosRequeridos ?? 1)})`}</Button>
                <Button type="button" variant="ghost" disabled={imeiBusy} onClick={() => { setImeiFase(null); setImeiDatos(null) }}>Cancelar</Button>
              </div>
            </div>
          )}
          {imeiFase === 'resultado' && imeiDatos && (
            <div className="mt-2 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge color={imeiDatos.status === 'verificado' ? 'green' : imeiDatos.status === 'parcial' || imeiDatos.status === 'conciliar' ? 'orange' : 'slate'}>{imeiDatos.etiqueta || (imeiDatos.status === 'verificado' ? 'Verificado' : 'No verificado')}</Badge>
                {(imeiDatos.simulado || imeiDatos.esMock) ? <Badge color="blue">SIMULADO</Badge> : <span className="text-xs text-mute">{imeiDatos.serviceName || 'Apple Basic'}</span>}
                {imeiSaldo !== null && <span className="text-xs text-mute" data-testid="imei-resultado-saldo">{sinVerificaciones ? 'No disponible en tu cuenta' : `Te quedan ${textoVerificaciones(imeiSaldo)}`}</span>}
                {(imeiDatos.simulado || imeiDatos.esMock) && <span className="text-xs text-mute">Sin cobro: respuesta simulada de la fase 1</span>}
              </div>
              {(imeiDatos.campos || imeiDatos.normalized || []).map(campo => (
                <p key={campo.clave} className="text-xs"><span className="font-semibold text-fore">{campo.etiqueta}:</span> <span className={campo.valor ? 'text-fore/90' : 'text-mute'}>{campo.valor || 'No verificado'}</span> <span className="text-mute">· {campo.fuente}{campo.hora ? ` · ${new Date(campo.hora).toLocaleString('es-PY')}` : ''}</span></p>
              ))}
              <Button type="button" variant="ghost" className="px-2 text-xs" onClick={() => { setImeiFase(null); setImeiDatos(null) }}>Cerrar</Button>
            </div>
          )}
        </section>

                {/* #240 PhoneCheck: checklist de inspección con semáforo, puntaje y grado */}
        <section className="rounded-2xl border border-ink-600 p-4" data-testid="unidad-phonecheck">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className={ROTULO_SECCION}>PhoneCheck · Inspección</h3>
            {(() => {
              const estado = estadoInspeccion({ inspection: inspeccionOficial, borrador: inspeccion })
              const color = (grado) => grado === 'A' ? 'green' : grado === 'B' ? 'orange' : 'red'
              if (!estado.oficial && estado.provisional.puntaje === null) return <Badge color="slate">Sin inspeccionar</Badge>
              return <span className="flex flex-wrap items-center gap-1.5">
                {estado.oficial
                  ? <Badge color={color(estado.oficial.grado)} data-testid="unidad-phonecheck-oficial" title={`Grado oficial guardado en la unidad${estado.oficial.guardadoPor ? ` por ${estado.oficial.guardadoPor}` : ''}`}>Grado {estado.oficial.grado} · oficial</Badge>
                  : <Badge color="slate" data-testid="unidad-phonecheck-provisional">Provisional {estado.provisional.grado}</Badge>}
                {estado.oficial && <span className="text-xs text-mute">{estado.oficial.puntaje}/100{estado.oficial.guardadoEn ? ` · guardado el ${fechaHora(estado.oficial.guardadoEn)}${estado.oficial.guardadoPor ? ` por ${estado.oficial.guardadoPor}` : ''}` : ''}</span>}
                {estado.sinGuardar
                  ? <Badge color="orange" data-testid="unidad-phonecheck-sin-guardar" title="Hay cambios en el checklist que todavía no se guardaron">Cambios sin guardar{estado.provisional.grado && estado.oficial && estado.provisional.grado !== estado.oficial.grado ? ` · provisional ${estado.provisional.grado}` : ''}</Badge>
                  : estado.oficial && <Badge color="slate" data-testid="unidad-phonecheck-guardado">Guardado</Badge>}
              </span>
            })()}
          </div>
          <p className="mt-1 text-xs text-mute">Semáforo por ítem; si algo falla o queda con observación, agregá una nota. El grado A/B/C se calcula del checklist (A ≥ 90, B ≥ 75). <span data-testid="unidad-phonecheck-progreso">{(() => { const { marcados, total } = estadoInspeccion({ inspection: inspeccionOficial, borrador: inspeccion }); return `${marcados} de ${total} con resultado` })()}</span></p>
          <div className="mt-3 space-y-2">
            {INSPECCION_ITEMS.map(item => {
              const actual = inspeccion.items[item.clave] || {}
              return <div key={item.clave} className="grid gap-2 rounded-xl border border-ink-600 p-2 sm:grid-cols-[minmax(11rem,1fr)_minmax(0,1.4fr)]" title={item.ayuda}>
                <span className="flex items-center gap-2 text-sm"><span className={`h-2 w-2 shrink-0 rounded-full ${INSPECCION_ESTADOS[actual.estado]?.tone === 'green' ? 'bg-ok' : INSPECCION_ESTADOS[actual.estado]?.tone === 'orange' ? 'bg-warn' : INSPECCION_ESTADOS[actual.estado]?.tone === 'red' ? 'bg-bad' : 'bg-mute'}`} /><b className="font-semibold text-fore">{item.label}</b></span>
                <span className="flex flex-wrap items-center gap-1">
                  {Object.entries(INSPECCION_ESTADOS).map(([clave, estado]) => <button key={clave} type="button" aria-pressed={actual.estado === clave} onClick={() => setInspeccion(actual2 => ({ ...actual2, items: { ...actual2.items, [item.clave]: { ...actual2.items[item.clave], estado: clave } } }))} className={`min-h-11 flex-1 rounded-lg border px-2 py-1 text-[10px] font-semibold transition md:min-h-0 md:flex-none ${actual.estado === clave ? (estado.tone === 'green' ? 'border-ok bg-ok/15 text-ok-text' : estado.tone === 'orange' ? 'border-warn bg-warn/15 text-warn-text' : estado.tone === 'red' ? 'border-bad bg-bad/15 text-bad-text' : 'border-ink-500 bg-ink-700 text-fore') : 'border-ink-600 text-mute hover:border-fono/40'}`}>{estado.label}</button>)}
                  <input placeholder="Nota / evidencia" aria-label={`Nota de ${item.label}`} value={actual.nota || ''} onChange={event => setInspeccion(actual2 => ({ ...actual2, items: { ...actual2.items, [item.clave]: { ...actual2.items[item.clave], nota: event.target.value } } }))} className="min-w-[8rem] flex-1 rounded-lg border border-ink-600 bg-ink-800 px-2 py-1 text-xs text-fore outline-none focus:border-fono" />
                </span>
              </div>
            })}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-5">
            <Input aria-label="Batería %" inputMode="numeric" maxLength={3} placeholder="Batería %" value={inspeccion.bateriaPct} onChange={event => setInspeccion(actual => ({ ...actual, bateriaPct: event.target.value.replace(/\D/g, '') }))} />
            <Input aria-label="Ciclos de batería" inputMode="numeric" maxLength={5} placeholder="Ciclos" value={inspeccion.bateriaCiclos} onChange={event => setInspeccion(actual => ({ ...actual, bateriaCiclos: event.target.value.replace(/\D/g, '') }))} />
            <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2"><Input aria-label="Repuestos no OEM" placeholder="Repuestos no OEM / reparaciones" value={inspeccion.repuestosNoOem} onChange={event => setInspeccion(actual => ({ ...actual, repuestosNoOem: event.target.value }))} /><Input aria-label="Nota de repuestos no OEM" placeholder="Nota / detalle de la reparación" value={inspeccion.repuestosNoOemNota} onChange={event => setInspeccion(actual => ({ ...actual, repuestosNoOemNota: event.target.value }))} /></div>
              <MoneyInput aria-label="Costo de repuestos y arreglos" title="Lo que costó reparar o reponer los repuestos detectados: se suma al costo real del equipo para la ganancia y el seguro" placeholder="Costo de repuestos" value={inspeccion.costoRepuestosPyg} onValueChange={(valor) => setInspeccion(actual => ({ ...actual, costoRepuestosPyg: valor }))} />
              <div className="flex flex-wrap items-center gap-2 sm:col-span-2"><AttachmentInput inputRef={repuestosEvidenciaRef} className="hidden" onSelect={file => setRepuestosEvidencia(file)} onError={message => toast.error(message)} /><button type="button" onClick={() => repuestosEvidenciaRef.current?.click()} className="min-h-11 rounded-lg border border-ink-600 px-2 py-1 text-[10px] font-semibold text-mute transition hover:border-fono/40 md:min-h-0"><Icon name="image" className="mr-1 inline h-3 w-3" />{repuestosEvidencia ? repuestosEvidencia.name : 'Adjuntar foto de la reparación'}</button>{repuestosEvidencia && <Button type="button" variant="outline" className="px-2 text-xs" disabled={subiendoEvidencia} onClick={subirEvidenciaRepuestos}>{subiendoEvidencia ? 'Subiendo…' : 'Guardar evidencia'}</Button>}</div>
            <Button type="button" variant="outline" disabled={imeiBusy || sinVerificaciones} title={sinVerificaciones ? 'No disponible en tu cuenta' : 'Corre la verificación de IMEI y trae los bloqueos al checklist'} onClick={() => ejecutarConsultaCompleta({ precheck: imeiPrecheck, confirmar: imeiConfirmar, alCompletar: () => setInspeccion(actual => ({ ...actual, fuente: 'IMEIcheck' })) })}>{imeiBusy ? 'Verificando…' : 'Verificar y completar'}</Button>
          </div>
          {reparaciones.length > 0 && (
            <div className="mt-3 rounded-xl border border-ink-600 p-3" data-testid="unidad-reparaciones">
              <p className={ROTULO_SECCION}>Reparaciones del taller</p>
              <p className="mt-1 text-xs text-mute">Órdenes con este serial. Al pasar el costo, suma al <b className="text-fore">costo real del equipo</b> (ganancia y seguro) y queda auditado; se aplica una sola vez por orden.</p>
              <div className="mt-2 space-y-2">
                {reparaciones.map(reparacion => {
                  const monto = Number(reparacion.costPyg) || 0
                  const aplicada = Boolean(reparacion.repairsAppliedAt)
                  return <div key={reparacion.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink-600/70 p-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs text-fore"><b>{reparacion.label}</b>{reparacion.detail ? ` · ${reparacion.detail}` : ''}</p>
                      <p className="mt-0.5 text-[11px] text-mute">{monto > 0 ? gs(monto) : 'Sin costo cargado'}{aplicada ? ` · aplicada al costo el ${fechaHora(reparacion.repairsAppliedAt)}` : ''}</p>
                    </div>
                    {aplicada
                      ? <Badge color="green" title="El costo ya está sumado al costo real de la unidad">Aplicada</Badge>
                      : <Button type="button" variant="outline" disabled={Boolean(aplicandoReparacion) || monto <= 0} title={monto > 0 ? `Sumar ${gs(monto)} al costo real del equipo` : 'La orden no tiene costo cargado: completalo en el taller'} data-testid={`unidad-reparacion-aplicar-${reparacion.id}`} onClick={() => aplicarReparacion(reparacion)}>{aplicandoReparacion === reparacion.id ? 'Aplicando…' : 'Pasar al costo'}</Button>}
                  </div>
                })}
              </div>
              {esDemo && <p className="mt-2 text-[11px] text-mute">En la demo el vínculo se simula en este navegador.</p>}
            </div>
          )}
          {(() => {
            // #241 paso 6: los chips salen de la verificación de esta sesión o, si
            // no hay, de la última consulta real guardada del serial; siempre con
            // fuente y hora (sin datos inventados).
            const resumen = resumenVerificacion(imeiDatos || verificacion)
            if (!resumen?.chips.length) return null
            return <div className="mt-2" data-testid="unidad-locks">
              <div className="flex flex-wrap items-center gap-1.5">{resumen.chips.map(chip => <span key={chip.clave} className={`rounded-lg border px-2 py-1 text-[10px] font-semibold ${chip.ok ? 'border-ok/40 text-ok' : 'border-bad/40 text-bad'}`} title={`${chip.label}: ${chip.valor}`}>{chip.label}: {chip.valor}</span>)}</div>
              <p className="mt-1 text-[11px] text-mute" data-testid="unidad-locks-fuente">Fuente: {resumen.servicio}{resumen.fecha ? ` · ${fechaHora(resumen.fecha)}` : ''}{resumen.simulado ? ' · simulado' : ''} · {imeiDatos ? 'consulta de esta sesión' : 'última consulta guardada del serial'}</p>
            </div>
          })()}
          <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <Select aria-label="Cosmético" value={inspeccion.cosmetico} onChange={event => setInspeccion(actual => ({ ...actual, cosmetico: event.target.value }))}><option value="">Cosmético…</option>{COSMETICOS.map(valor => <option key={valor} value={valor}>{valor}</option>)}</Select>
            <Input aria-label="Nota general de inspección" placeholder="Nota general" value={inspeccion.nota} onChange={event => setInspeccion(actual => ({ ...actual, nota: event.target.value }))} />
            <Button type="button" disabled={guardandoInspeccion || busy} data-testid="unidad-phonecheck-guardar" onClick={async () => { setGuardandoInspeccion(true); try { const actualizada = await resources.inventoryUnits.update({ id: unit.id, action: 'inspection', inspection: inspeccion }); if (actualizada?.inspection) setInspeccionOficial(actualizada.inspection); toast.success('Inspección guardada.'); await load(); onChanged?.() } catch (cause) { toast.error(cause?.message || 'No se pudo guardar la inspección.') } finally { setGuardandoInspeccion(false) } }}>{guardandoInspeccion ? 'Guardando…' : 'Guardar inspección'}</Button>
          </div>
        </section>

                <Modal open={consultasOpen} onClose={() => setConsultasOpen(false)} title="Consultas IMEI · Conciliar" size="corto">
          <form onSubmit={buscarConsultasImei} className="flex flex-wrap items-end gap-2">
            <Input aria-label="IMEI a consultar" inputMode={esDemo ? 'text' : 'numeric'} maxLength={esDemo ? 16 : 15} value={consultasImei} onChange={event => setConsultasImei(esDemo ? event.target.value.toUpperCase().slice(0, 16) : event.target.value.replace(/\D/g, ''))} placeholder={esDemo ? 'IMEI o serial del demo' : 'IMEI de 15 dígitos'} autoCapitalize="characters" className="min-w-[10rem] flex-1" />
            <Button type="submit" disabled={consultaBusy} data-testid="imei-consultas-buscar">{consultaBusy ? 'Buscando…' : 'Buscar'}</Button>
          </form>
          {consultaError && <Aviso tono="error" className="mt-2">{consultaError}</Aviso>}
          <div className="mt-3 space-y-2" data-testid="imei-consultas-lista">
            {consultasFilas.map(fila => <article key={fila.id} className="rounded-xl border border-ink-600 p-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2"><Badge color={fila.status === 'verificado' ? 'green' : fila.status === 'conciliar' ? 'orange' : 'slate'}>{fila.etiqueta || fila.status}</Badge><span className="text-mute">{fila.imei || ''} · {fila.requestedAt ? new Date(fila.requestedAt).toLocaleString('es-PY') : ''}</span></span>
                {puedeConciliar && <Button type="button" className="px-2 text-xs" title="Avisarnos que esta consulta falló o no coincide (queda registrado)" data-testid={`imei-conciliar-${fila.id}`} onClick={() => abrirConciliacion(fila)}>Reportar problema</Button>}
              </div>
              {fila.status === 'conciliar' && fila.error ? <p className="mt-1 text-[11px] text-warn">{fila.error}</p> : null}
              {fila.conciliatedAt ? <p className="mt-1 text-[11px] text-mute">Revisada el {fechaHora(fila.conciliatedAt)}</p> : null}
            </article>)}
          </div>
        </Modal>

        {/* #233: conciliación de una consulta IMEI (acción auditada de admin/gerencia) */}
        <Modal open={Boolean(conciliando)} onClose={() => { if (!consultaBusy) setConciliando(null) }} title="Reportar problema de la consulta" size="formulario">
          {conciliando && <form onSubmit={guardarConciliacion} className="space-y-3">
            <p className="text-xs text-mute">IMEI {conciliando.imeiMasked || serialEnmascarado(conciliando.imei)} · {conciliando.serviceName || 'Apple Basic'} · registrada el {fechaHora(conciliando.requestedAt)}</p>
            <Textarea aria-label="Qué pasó" rows={3} maxLength={500} value={conciliando.note} onChange={event => setConciliando(actual => ({ ...actual, note: event.target.value }))} placeholder="Contanos qué pasó con la consulta" />
            <p className="text-[11px] text-mute">Nuestro equipo revisa el caso y, si corresponde, devuelve la verificación a tu saldo.</p>
            {consultaError && <Aviso tono="error" compact>{consultaError}</Aviso>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" disabled={consultaBusy} onClick={() => setConciliando(null)}>Cancelar</Button>
              <Button type="submit" disabled={consultaBusy} data-testid="imei-conciliar-guardar">{consultaBusy ? 'Enviando…' : 'Enviar reporte'}</Button>
            </div>
          </form>}
        </Modal>

        {/* Códigos de esta unidad. El QR y el código de barras se generan async:
            la sección se reserva desde el inicio para que el contenido de abajo
            (Acciones) no se mueva cuando llegan y un clic no se pierda. */}
        <section className="rounded-2xl border border-ink-600 p-4">
          <h3 className={ROTULO_SECCION}>Códigos de esta unidad</h3>
          <p className="mt-1 text-xs text-mute">El QR y el código de barras identifican esta unidad física (etiquetas, escaneo y verificación).</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-3">
            {codigos?.barcode
              ? <span className="min-w-0 flex-1" dangerouslySetInnerHTML={{ __html: codigos.barcode }} />
              : <span className="min-w-0 flex-1" aria-hidden="true" />}
            {codigos?.qr
              ? <img src={codigos.qr} alt={"QR de " + unit.serial} className="h-24 w-24" />
              : <span className="h-24 w-24 shrink-0" aria-hidden="true" />}
          </div>
          <p className="mt-2 font-mono text-[11px] text-mute">{unit.serial}</p>
        </section>

        {/* Retiro/ajuste con autorización para roles que no gestionan inventario */}
        {!canManage && !['SOLD', 'RESERVED', 'IN_TRANSIT'].includes(unit.status) && (
          <section className="rounded-2xl border border-ink-600 p-4">
            <h3 className={ROTULO_SECCION}>Autorización de stock</h3>
            <p className="mt-1 text-xs text-mute">Tu rol no retira ni ajusta unidades directamente: pedí autorización a gerencia y ejecutala desde acá.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {unit.status === 'AVAILABLE' && <Button variant="outline" disabled={stockBusy} title="Sacar la unidad del stock (queda en Eliminados)" onClick={() => abrirStock('remove')}>Dar de baja</Button>}
              <Button variant="outline" disabled={stockBusy} title={unit.status === 'DEFECTIVE' ? 'Devolver la unidad al stock disponible' : 'Marcar la unidad en revisión con un motivo'} onClick={() => abrirStock('adjust')}>{unit.status === 'DEFECTIVE' ? 'Habilitar' : 'Enviar a revisión'}</Button>
            </div>
            <div className="mt-3">
              <AutorizacionBloque
                key={authStockVersion}
                kind="STOCK_ADJUST"
                entity="INVENTORY_UNIT"
                entityId={unit.id}
                sinMonto
                soloEstado
                titulo="Retiro o ajuste de la unidad"
                descripcion="Pedí autorización con el motivo; con una aprobada podés ejecutar el retiro o ajuste."
                onSelect={setAuthStock}
                bloqueado={stockBusy}
              />
            </div>
          </section>
        )}

        {/* Cronología */}
        <section className="rounded-2xl border border-ink-600 p-4" data-testid="unidad-cronologia">
          <h3 className={cn('flex items-center gap-2', ROTULO_SECCION)}><Icon name="clock" className="h-3.5 w-3.5" /> Cronología</h3>
          {!canManage && <p className="mt-2 text-sm text-mute">La cronología con comentarios y fotos está disponible para administración y gerencia.</p>}
          {canManage && (
            <>
              <form onSubmit={enviarComentario} className="mt-3 space-y-2">
                <Textarea aria-label="Comentario de la unidad" rows={2} maxLength={2000} value={comentario} onChange={event => setComentario(event.target.value)} placeholder="Escribí un comentario o evidencia para esta unidad…" />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-500 px-3 py-1.5 text-xs text-mute transition hover:border-fono hover:text-fore">
                    <Icon name="image" className="h-3.5 w-3.5" />{adjunto ? adjunto.name : 'Adjuntar foto o PDF'}
                    <AttachmentInput inputRef={fileRef} className="hidden" onSelect={file => { setAdjunto(file); setError('') }} onError={setError} />
                  </label>
                  <Button type="submit" disabled={subiendo || (!comentario.trim() && !adjunto)}>{subiendo ? 'Enviando…' : 'Comentar'}</Button>
                </div>
              </form>
              {error && <Aviso tono="error" className="mt-3">{error}</Aviso>}
              {margen && (
                <dl className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-ink-600 bg-ink-800 p-3 text-xs sm:grid-cols-3" data-testid="unidad-margen">
                  <div><dt className="text-mute">Costo</dt><dd className="font-semibold tabular-nums">{montoTexto(margen.costPyg)}</dd></div>
                  <div><dt className="text-mute">Vendida{margen.pedido ? ` en ${margen.pedido}` : ''}</dt><dd className="font-semibold tabular-nums">{montoTexto(margen.ventaPyg)}</dd></div>
                  <div><dt className="text-mute">Margen</dt><dd className={cn('font-semibold tabular-nums', margen.margenPyg < 0 ? 'text-bad' : 'text-ok')}>{montoTexto(margen.margenPyg)}</dd></div>
                </dl>
              )}
              {loading && <div className="mt-4 space-y-2"><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div>}
              {!loading && <div className="mt-4 space-y-4">
                {events.map((event, index) => <article key={event.id || index} className="flex gap-3">
                  <span title={event.user?.name || 'Sistema'}><Avatar user={event.user || { name: 'Sistema' }} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-mute"><span className="font-semibold text-fore">{relativeDate(event.createdAt)}</span><span className="ml-2 rounded border border-ink-500 px-1.5 py-0.5 text-[10px]">{event.label || EVENT_LABEL[event.type] || event.type}</span></p>
                    {event.detail ? <p className="mt-1 whitespace-pre-wrap text-sm text-fore/90">{event.detail}</p> : null}
                    {(event.photos || []).length > 0 && <div className="mt-2 flex flex-wrap gap-2">{event.photos.map(photo => <FotoMini key={photo.id} unitId={unit.id} commentId={event.id} photo={photo} />)}</div>}
                  </div>
                </article>)}
                {!events.length && <p className="text-sm text-mute">Todavía no hay movimientos para esta unidad.</p>}
              </div>}
            </>
          )}
        </section>
          </div>

          {/* Columna derecha (≤340 px): dónde está, de quién es, garantía y datos internos */}
          <aside className="min-w-0 space-y-4" data-testid="unidad-lateral" aria-label="Ubicación, proveedor, garantía e información interna">
            <TarjetaFicha titulo="Ubicación">
              <CampoFicha etiqueta="Depósito" ayuda="Depósito o sucursal donde está la unidad" puedeEditar={canManage} guardando={busy} testId="unidad-ubicacion"
                onAbrir={() => setUbicacion(unit.locationId || '')}
                onGuardar={async () => { await onMove?.(unit, ubicacion || null); onChanged?.() }}
                editor={<Select aria-label="Ubicación de la unidad" value={ubicacion} disabled={busy} onChange={event => setUbicacion(event.target.value)}>
                  <option value="">Sin ubicación</option>
                  {locations.filter(location => location.branchId === unit.branchId && location.isActive).map(location => <option key={location.id} value={location.id}>{location.name}</option>)}
                </Select>}>
                {unit.location?.name || 'Sin ubicación'}
                <span className="block text-xs font-normal text-mute">{unit.branch?.name || 'Sucursal'}</span>
              </CampoFicha>
            </TarjetaFicha>

            <TarjetaFicha titulo="Proveedor" data-testid="unidad-proveedor">
              {proveedorSigla || proveedorNombre
                ? (
                  <div className="space-y-1">
                    <InsigniaProveedor sigla={proveedorSigla || proveedorNombre.slice(0, 3)} color={unit.supplier?.color} icono={unit.supplier?.icon} nombre={proveedorNombre} />
                    {proveedorNombre && <p className={cn('truncate text-sm', proveedorCompleto ? 'font-semibold' : 'text-xs text-mute')} data-testid="unidad-proveedor-nombre">{proveedorNombre}</p>}
                  </div>
                )
                : <p className="text-sm text-mute">Sin proveedor</p>}
            </TarjetaFicha>

            <TarjetaFicha titulo="Garantía">
              <CampoFicha etiqueta="Vence" puedeEditar={canManage} guardando={guardandoCampo} testId="unidad-garantia"
                onAbrir={() => setGarantiaMes(garantia ? garantia.toISOString().slice(0, 7) : '')}
                onGuardar={() => guardarDetalles({ warrantyUntil: garantiaMes || null }, garantiaMes ? 'Garantía guardada.' : 'Garantía quitada.')}
                editor={<Input type="month" aria-label="Mes de vencimiento de la garantía" value={garantiaMes} onChange={event => setGarantiaMes(event.target.value)} />}>
                {garantia ? <>{garantiaTexto} · {garantia.getTime() < Date.now() ? <span className="text-bad">vencida</span> : <span className="text-ok">vigente</span>}</> : <span className="font-normal text-mute">Sin garantía registrada</span>}
              </CampoFicha>
            </TarjetaFicha>

            {/* Interno: nunca va a etiquetas ni a comprobantes del cliente */}
            <TarjetaFicha titulo="Interno" data-testid="unidad-interno" className="bg-ink-800/30">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-mute">Código interno</dt>
                  <dd className="mt-0.5 font-mono font-semibold" data-testid="unidad-codigo-interno">{unit.internalCode || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-mute">Verificado por</dt>
                  <dd className="mt-0.5">
                    {verificador && unit.lastVerifiedAt
                      ? <span className="flex items-center gap-1.5 text-xs" title={`Verificó ${verificador.name}`}><Avatar user={verificador} size="sm" /><span>{verificador.name} · {relativeDate(unit.lastVerifiedAt)}{unit.verificationCount > 1 ? ` · ${unit.verificationCount} veces` : ''}</span></span>
                      : <span className="text-xs text-mute">Sin verificación física registrada.</span>}
                  </dd>
                </div>
                {canManage && (
                  <div>
                    <dt className="text-xs text-mute">Historial</dt>
                    <dd className="mt-0.5"><button type="button" className="text-xs font-semibold text-fono-light underline-offset-2 hover:underline" onClick={() => document.querySelector('[data-testid="unidad-cronologia"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Ver cronología{events.length ? ` (${events.length})` : ''}</button></dd>
                  </div>
                )}
              </dl>
            </TarjetaFicha>
          </aside>
        </div>
      </div>

      <Modal
        open={Boolean(stockAction)}
        onClose={() => { if (!stockBusy) setStockAction(null) }}
        title={stockAction === 'remove' ? 'Dar de baja la unidad' : unit.status === 'DEFECTIVE' ? 'Habilitar unidad' : 'Marcar en revisión'} size="formulario">
        <div className="space-y-3">
          <p className="text-sm text-mute">
            IMEI {unit.serial} · {authStock ? 'Hay una autorización aprobada: al confirmar se ejecuta la acción.' : 'Se envía la solicitud a gerencia con este motivo.'}
          </p>
          <Textarea rows={3} maxLength={500} value={stockMotivo} onChange={event => setStockMotivo(event.target.value)} placeholder="Indicá el motivo (mínimo 3 caracteres)" />
          {stockError && <Aviso tono="error" compact>{stockError}</Aviso>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setStockAction(null)} disabled={stockBusy}>Cancelar</Button>
            <Button type="button" onClick={confirmarStock} disabled={stockBusy || stockMotivo.trim().length < 3}>
              {stockBusy ? 'Guardando…' : authStock ? 'Ejecutar' : 'Solicitar autorización'}
            </Button>
          </div>
        </div>
      </Modal>
    </VentanaDetalle>
  )
}
