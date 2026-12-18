import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSesion } from '@/lib/sesion'
import { useModulos } from '@/lib/useModulos'
import { descargarCsvCliente } from '@/utils/descargarArchivo'
import { copiarAlPortapapeles } from '@/utils/portapapeles'
import { getProductos } from '@/lib/storage'
import { listDemoUnits } from '@/lib/demoInventory'
import { gs } from '@/utils/calculos'
import { montoUsd } from '@/utils/moneda'
import { categoriaMeta } from '@/lib/categoriasProducto'
import { chipsAccesorio, filtrarPorAccesorio, textoCompatibilidad } from '@/lib/categoriasAccesorio'
import FotoProducto from '@/components/shared/FotoProducto'
import { Badge, Button, Select } from '@/components/ui'
import { Modal } from '@/components/shared/popupKit'
import Icon from '@/components/shared/Icon'
import SearchField from '@/components/shared/SearchField'
import BarraModulo from '@/components/shared/BarraModulo'
import ResumenMetricas from '@/components/shared/ResumenMetricas'
import { cn } from '@/lib/utils'
import { SellerFeedback, SellerSection, useSellerData } from './SellerData'
import { useBusquedaDiferida } from '@/hooks/useBusquedaDiferida'
import { useVistaListaGrid } from '@/hooks/useVistaListaGrid'
import ProductoDetalle from '@/components/productos/ProductoDetalle'
import { usePantallaAngosta } from '@/hooks/usePantallaAngosta'
import ListGridToggle from '@/components/shared/ListGridToggle'
import ComboManager from '@/components/productos/ComboManager'
import ImportarProductos from '@/components/productos/ImportarProductos'
import BarraLote from '@/components/shared/BarraLote'
import EtiquetasProductoModal from '@/components/shared/EtiquetasProductoModal'
import { alternarId, seleccionarTodos } from '@/lib/seleccionLote'
import { useToast } from '@/components/ui'
import { CELDA_IDENTIDAD_GRANDE } from '@/components/shared/tabla'
import { PIE_ACCIONES } from '@/components/shared/formulario'
import { useStockDisplay } from '@/hooks/useStockDisplay'
import { estiloCondicion } from '@/lib/stockDisplay'
import { familiaCondicion } from '@/lib/planilla'
import '@/components/stock/planilla.css'
import '@/components/productos/productosRediseno.css'

export const productFields = (row) => ({ ...row, id: row.id, name: row.name || row.nombre || '', sku: row.sku || '', price: row.pricePyg ?? row.precioVenta, stock: row.stock })
// #31b: en el demo la condición real de un producto sale de sus unidades
// serializadas DISPONIBLES (no de un campo estático), para que el badge muestre la
// mezcla (nuevo + seminuevo) en vez de un único «Nuevo». En modo real, el backend
// del catálogo adjunta `conditionCounts`; sin él, el badge cae al único `condition`.
const contarCondicionesDemo = () => {
  const porProducto = new Map()
  for (const unidad of listDemoUnits()) {
    if (!unidad?.productId || unidad.status !== 'AVAILABLE') continue
    const cuenta = porProducto.get(unidad.productId) || { NEW: 0, USED: 0, REFURBISHED: 0 }
    cuenta[unidad.condition || 'NEW'] = (cuenta[unidad.condition || 'NEW'] || 0) + 1
    porProducto.set(unidad.productId, cuenta)
  }
  return porProducto
}
const demoProducts = () => {
  const condiciones = contarCondicionesDemo()
  return getProductos()
    .filter((row) => row.activo !== false)
    .map((row) => (condiciones.has(row.id) ? { ...row, conditionCounts: condiciones.get(row.id) } : row))
}

const CONDITION = { NEW: 'Nuevo', USED: 'Seminuevo', REFURBISHED: 'Reacondicionado' }
const CONDITION_TONE = { NEW: 'green', USED: 'orange', REFURBISHED: 'slate' }
const fotoDe = (row) => row?.thumbUrl || row?.imagenes?.[0] || row?.imagen || null
const precio = (row) => Number(row?.pricePyg ?? row?.precioVenta ?? 0)
const mayorista = (row) => Number(row?.wholesalePricePyg ?? 0)
const usd = (row) => Number(row?.priceUsd ?? 0)

// #30 — la capacidad (GB/TB) se destaca en una cápsula propia en la tarjeta,
// para leerla de un vistazo en vez de mezclada dentro del nombre.
const CAP_RE = /\b(\d+)\s?(TB|GB)\b/i
const capacidadProducto = (row) => {
  const campo = String(row?.capacity || '').trim()
  if (campo) return campo.replace(/\s+/g, '').toUpperCase()
  const m = String(row?.name || '').match(CAP_RE)
  return m ? `${m[1]}${m[2].toUpperCase()}` : ''
}
// Nombre sin la capacidad: cuando se muestra en cápsula no se repite en el nombre.
const nombreSinCapacidad = (row) => {
  const limpio = String(row?.name || '').replace(CAP_RE, '').replace(/\s{2,}/g, ' ').trim()
  return limpio || row?.name || ''
}

// Tabla compacta del catálogo: una fila por producto, encabezados ordenables y
// el precio/stock siempre en la misma columna.
const GRID_CATALOGO_SIN_MAYORISTA = 'grid min-w-0 grid-cols-[2.75rem_minmax(0,1.6fr)_5rem_6.5rem_minmax(0,1fr)_8rem_3rem] xl:grid-cols-[2.75rem_minmax(0,1.6fr)_5rem_6.5rem_minmax(0,1fr)_5.5rem_8rem_3rem] items-center gap-x-2'
const GRID_CATALOGO = 'grid min-w-0 grid-cols-[2.75rem_minmax(0,1.6fr)_5rem_6.5rem_minmax(0,1fr)_8rem_3rem] xl:grid-cols-[2.75rem_minmax(0,1.6fr)_5rem_6.5rem_minmax(0,1fr)_8rem_5.5rem_8rem_3rem] items-center gap-x-2'
const usdTexto = (row) => usd(row) > 0 ? montoUsd(usd(row)) : '—'

// Sin condición cargada el catálogo dice «Nuevo»; el color de la fila también.
const condicionFila = (row) => ({ condition: row.condition || 'NEW' })

// #31b: la condición del catálogo sale de las unidades DISPONIBLES, no de un campo
// estático. Con una sola condición muestra su etiqueta (como antes); con mezcla,
// cada condición presente con su conteo, para no decir «Nuevo» cuando adentro hay
// nuevos + seminuevos. `conditionCounts` lo arma storage (demo) / el catálogo (real);
// sin él cae al único `row.condition`.
const CONDITION_ORDER = ['NEW', 'USED', 'REFURBISHED']
const CONDITION_CORTO = { NEW: 'Nuevo', USED: 'Semi', REFURBISHED: 'Reac' }
const resumenCondicion = (row) => {
  const counts = row.conditionCounts
  const presentes = counts ? CONDITION_ORDER.filter((clave) => counts[clave] > 0) : []
  if (presentes.length <= 1) {
    const unica = presentes[0] || row.condition || 'NEW'
    return [{ key: unica, label: CONDITION[unica] || 'Nuevo', tone: CONDITION_TONE[unica] || 'slate', count: null }]
  }
  return presentes.map((clave) => ({ key: clave, label: CONDITION_CORTO[clave], tone: CONDITION_TONE[clave], count: counts[clave] }))
}
const tituloCondicion = (row) => resumenCondicion(row).map((c) => (c.count != null ? `${CONDITION[c.key]}: ${c.count}` : CONDITION[c.key])).join(' · ')

function FilaProducto({ row, onClick, seleccionado = false, onAlternar, colores, mayoristas = true }) {
  const stock = Number(row.stock ?? 0)
  return (
    <div
      data-condicion={familiaCondicion(condicionFila(row))}
      data-propio={estiloCondicion(condicionFila(row), colores) ? 'true' : undefined}
      style={estiloCondicion(condicionFila(row), colores)}
      role="button"
      tabIndex={0}
      data-testid="producto-fila"
      onClick={onClick}
      onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onClick?.() } }}
      className={cn(mayoristas ? GRID_CATALOGO : GRID_CATALOGO_SIN_MAYORISTA, 'cond-color min-h-11 cursor-pointer rounded-lg px-3.5 py-px transition hover:border-fono/40')}
    >
      <label className="flex h-11 w-11 items-center justify-center" onClick={(event) => event.stopPropagation()}>
        <input type="checkbox" className="h-4 min-h-0 w-4 accent-fono" aria-label={`Seleccionar ${row.name || 'producto'}`} checked={seleccionado} onChange={() => onAlternar?.()} />
      </label>
      <span className={CELDA_IDENTIDAD_GRANDE} title={row.name}><FotoProducto src={fotoDe(row)} size={24} icono={categoriaMeta(row).icon} className="mr-1.5 align-middle" />{row.name}{textoCompatibilidad(row) && <span className="ml-1.5 text-[11px] font-normal text-mute">{textoCompatibilidad(row)}</span>}</span>
      <span className="truncate text-[11px] text-mute" title={row.category || undefined}>{categoriaMeta(row).label}</span>
      <span className="flex min-w-0 flex-col justify-self-start gap-0.5" title={tituloCondicion(row)}>
        {resumenCondicion(row).map((c) => (
          <Badge key={c.key} color={c.tone} className="w-fit whitespace-nowrap px-1.5 py-0 text-[10px]">{c.label}</Badge>
        ))}
      </span>
      <span className="truncate font-mono text-[11px] text-mute" title={row.sku || undefined}>{row.sku || 'Sin SKU'}</span>
      {mayoristas && <span className="hidden whitespace-nowrap text-right text-xs tabular-nums text-mute xl:block">{mayorista(row) > 0 ? gs(mayorista(row)) : '—'}</span>}
      <span className="hidden whitespace-nowrap text-right text-xs tabular-nums text-mute xl:block">{usdTexto(row)}</span>
      <span className="whitespace-nowrap text-right text-sm font-bold tabular-nums text-fore">{precio(row) > 0 ? gs(precio(row)) : '—'}</span>
      <span className={cn('justify-self-end rounded-md border px-1.5 py-0.5 text-[10px] font-bold tabular-nums', stock > 0 ? 'border-ok/25 bg-ok/10 font-bold text-fore' : 'border-ink-500 bg-ink-700/40 text-mute')}>{stock}</span>
    </div>
  )
}

// Tarjeta compacta para la vista de cuadrícula.
function TarjetaProducto({ row, onClick, mayoristas = true }) {
  const stock = Number(row.stock ?? 0)
  const cap = capacidadProducto(row)
  const nombre = cap ? nombreSinCapacidad(row) : row.name
  return (
    <button type="button" data-testid="producto-fila" onClick={onClick} className="group flex w-full flex-col rounded-2xl border border-fore/10 bg-ink-800/40 p-3 text-left md:p-4 transition hover:border-fono/40 hover:bg-ink-700/50">
      <span className="flex items-start justify-between gap-2">
        <FotoProducto src={fotoDe(row)} size={40} icono={categoriaMeta(row).icon} />
        <b className="min-w-0 flex-1 truncate text-sm">{nombre}</b>
      </span>
      <span className="mt-1 flex flex-wrap items-center gap-1" title={tituloCondicion(row)}>
        {resumenCondicion(row).map((c) => (
          <Badge key={c.key} color={c.tone} className="whitespace-nowrap">{c.label}</Badge>
        ))}
      </span>
      <span className="mt-1 flex items-center gap-1.5">
        {cap && <span data-testid="producto-capacidad" className="shrink-0 rounded-full bg-fono/15 px-2 py-0.5 text-[11px] font-bold text-fono-light" title={`Capacidad ${cap}`}>{cap}</span>}
        <span className="min-w-0 truncate font-mono text-[11px] text-mute">{row.sku || 'Sin SKU'}{row.category ? ` · ${row.category}` : ''}</span>
      </span>
      {textoCompatibilidad(row) && <span className="mt-0.5 block truncate text-[11px] text-mute">{textoCompatibilidad(row)}</span>}
      <span className="mt-2 text-lg font-bold tabular-nums text-fono-light md:mt-3 md:text-xl">{precio(row) > 0 ? gs(precio(row)) : '—'}</span>
      {mayoristas && mayorista(row) > 0 && <span className="mt-0.5 text-[11px] text-mute">Mayorista {gs(mayorista(row))}</span>}
      {usd(row) > 0 && <span className="mt-0.5 text-[11px] text-mute">US$ {usd(row).toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>}
      <span className="mt-3 flex items-center justify-between">
        <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-bold', stock > 0 ? 'border-ok/25 bg-ok/10 text-ok' : 'border-ink-500 bg-ink-700/40 text-mute')}>{stock} en stock</span>
        <Icon name="chevron" className="h-3.5 w-3.5 -rotate-90 text-mute transition group-hover:text-fono-light" />
      </span>
    </button>
  )
}

export default function SellerCatalog() {
  const mayoristas = useModulos().activo('mayoristas')
  const { esDemo, sesion, usuario } = useSesion()
  const toast = useToast()
  const [seleccionados, setSeleccionados] = useState([])
  const { colores } = useStockDisplay()
  const esOwner = Boolean(sesion?.esPropietario || usuario?.role === 'ADMIN')
  // #287: la vista de Productos comparte contexto con la de Unidades: `q` (la
  // búsqueda) y `producto` (llegar desde una unidad a su ficha).
  const [searchParams, setSearchParams] = useSearchParams()
  const qUrl = searchParams.get('q') || ''
  const productoUrl = searchParams.get('producto') || ''
  const [query, setQuery] = useState(qUrl)
  const [search, setSearch] = useState(qUrl)
  const busquedaDiferida = useBusquedaDiferida(query)
  const [categoria, setCategoria] = useState('todas')
  const [condicion, setCondicion] = useState('todas')
  const [accesorio, setAccesorio] = useState('todas')
  const [soloStock, setSoloStock] = useState(false)
  const [orden, setOrden] = useState({ key: 'recientes', dir: 'asc' })
  const [vistaElegida, cambiarVista] = useVistaListaGrid('productos')
  // #396: bajo 768 px el catálogo son tarjetas (no una tabla de 61rem con scroll).
  const movil = usePantallaAngosta('(min-width: 768px)')
  const vista = movil ? 'grid' : vistaElegida
  const [seleccion, setSeleccion] = useState(null)
  // #307: copiar precios muestra antes lo que se va a copiar.
  const [previewPrecios, setPreviewPrecios] = useState(false)
  const [combosOpen, setCombosOpen] = useState(false)
  const [etiquetasOpen, setEtiquetasOpen] = useState(false)
  const searchRef = useRef(null)
  useEffect(() => { setSearch(busquedaDiferida.trim()) }, [busquedaDiferida])
  // La búsqueda puede llegar por URL (switch desde Unidades).
  useEffect(() => { if (qUrl) { setQuery(qUrl); setSearch(qUrl) } }, [qUrl])
  const data = useSellerData(`/api/products?q=${encodeURIComponent(search)}`, productFields, demoProducts, esDemo, { limit: 50 })
  const canManage = Boolean(sesion?.esPropietario || ['ADMIN', 'GERENTE'].includes(sesion?.rol) || ['ADMIN', 'GERENTE'].includes(usuario?.role))
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.rows
      .filter((row) => esDemo ? `${row.name} ${row.sku}`.toLowerCase().includes(q) : true)
      .filter((row) => categoria === 'todas' || row.category === categoria)
      .filter((row) => condicion === 'todas' || row.condition === condicion)
      .filter((row) => !soloStock || Number(row.stock ?? 0) > 0)
      .filter((row) => filtrarPorAccesorio([row], accesorio).length > 0)
  }, [data.rows, search, categoria, condicion, soloStock, esDemo, accesorio])
  const chipsAcc = useMemo(() => chipsAccesorio(data.rows), [data.rows])
  const categorias = useMemo(() => [...new Set(data.rows.map(row => row.category).filter(Boolean))].sort(), [data.rows])
  const ordenarPor = (key) => setOrden(current => current.key === key
    ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
    : { key, dir: ['mayorista', 'usd', 'precio', 'stock'].includes(key) ? 'desc' : 'asc' })
  const encabezado = (key, label, extra = '') => (
    <button type="button" onClick={() => ordenarPor(key)} className={cn('min-h-11 flex items-center gap-1 truncate text-left text-[10px] font-bold uppercase tracking-wider transition hover:text-fore', orden.key === key ? 'text-fono-light' : 'text-mute', extra)}>
      {label}<span className="shrink-0">{orden.key === key ? (orden.dir === 'asc' ? '↑' : '↓') : ''}</span>
    </button>
  )
  const valorOrden = (row, key) => {
    if (key === 'producto') return String(row.name || '')
    if (key === 'categoria') return String(row.category || '')
    if (key === 'condicion') return String(row.condition || '')
    if (key === 'sku') return String(row.sku || '')
    if (key === 'mayorista') return mayorista(row)
    if (key === 'usd') return usd(row)
    if (key === 'precio') return precio(row)
    if (key === 'stock') return Number(row.stock ?? 0)
    return 0
  }
  const ordenadas = useMemo(() => {
    if (orden.key === 'recientes') return rows
    const factor = orden.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const va = valorOrden(a, orden.key); const vb = valorOrden(b, orden.key)
      if (typeof va === 'string' || typeof vb === 'string') return String(va).localeCompare(String(vb), 'es') * factor
      return (va - vb) * factor
    })
  }, [rows, orden])
  // Llegar desde una unidad (`?producto=<id>`, con `q` acotando la búsqueda)
  // abre la ficha del producto y limpia el parámetro para no reabrirla al
  // cerrar el detalle.
  useEffect(() => {
    if (!productoUrl) return
    const fila = data.rows.find((row) => row.id === productoUrl)
    if (!fila) return
    setSeleccion(fila)
    setSearchParams((actuales) => {
      const params = new URLSearchParams(actuales)
      params.delete('producto')
      return params
    }, { replace: true })
  }, [productoUrl, data.rows, setSearchParams])
  useEffect(() => {
    if (window.__mobosFocusSearch) {
      delete window.__mobosFocusSearch
      searchRef.current?.focus()
    }
    function onFocusSearch() {
      delete window.__mobosFocusSearch
      searchRef.current?.focus()
    }
    window.addEventListener('mobos:focus-search', onFocusSearch)
    return () => window.removeEventListener('mobos:focus-search', onFocusSearch)
  }, [])
  function vender(producto) {
    try { sessionStorage.setItem('mobos:venta-handoff', JSON.stringify({ productId: producto.id, ts: Date.now() })) } catch { /* la venta sigue disponible sin preselección */ }
    window.location.assign('/ventas')
  }
  const elegidos = () => ordenadas.filter((row) => seleccionados.includes(row.id))
  const textoPrecios = () => elegidos().map((row) => `${row.name} · ${precio(row) > 0 ? gs(precio(row)) : 'sin precio'} · stock ${Number(row.stock || 0)}`).join('\n')
  async function copiarPrecios() {
    const lista = elegidos()
    if (await copiarAlPortapapeles(textoPrecios())) toast.success(`${lista.length} producto(s) copiados.`); else toast.error('No se pudo copiar la lista.')
    setPreviewPrecios(false)
  }
  function exportarSeleccionados() {
    const lista = elegidos()
    const filasCsv = [['Nombre', 'SKU', 'Categoría', 'Condición', 'Precio', ...(mayoristas ? ['Mayorista'] : []), 'USD', 'Stock'], ...lista.map((row) => [row.name || '', row.sku || '', row.category || '', CONDITION[row.condition] || 'Nuevo', String(precio(row)), ...(mayoristas ? [String(mayorista(row))] : []), String(usd(row)), String(Number(row.stock || 0))])]
    const csv = filasCsv.map((fila) => fila.map((celda) => `"${String(celda).replace(/"/g, '""')}"`).join(',')).join('\n')
    descargarCsvCliente('mobos-productos-seleccionados.csv', csv)
    toast.success(`${lista.length} producto(s) exportados.`)
  }

  const indiceSeleccion = seleccion ? ordenadas.findIndex((row) => row.id === seleccion.id) : -1
  const enStock = data.rows.filter((fila) => Number(fila.stock) > 0).length
  const agotados = data.rows.length - enStock
  // #352: con costo null (permiso apagado) no se muestra «Valor a costo» en Gs 0.
  const hayCosto = data.rows.some((fila) => (fila.costPyg ?? fila.precioCosto) != null)
  const valorCosto = data.rows.reduce((suma, fila) => suma + Number(fila.costPyg ?? fila.precioCosto ?? 0) * Number(fila.stock || 0), 0)

  return <SellerSection title="Productos"><div data-testid="catalogo-productos" className="prod-rediseno min-w-0 space-y-3 max-lg:[&_button]:min-h-11 max-lg:[&_button]:min-w-11">
    {/* #256: barra de módulo única (identidad + acciones juntas). */}
    <BarraModulo
      icono="phone"
      titulo="Productos"
      descripcion="Catálogo de consulta y edición: precio, mayorista, stock y equipos por IMEI."
      testId="barra-productos"
    >
      {/* #396: Productos ⇄ Unidades ya son pestañas del shell; el switch
          repetido en la barra se sacó (el contexto viaja por los enlaces de las fichas). */}
      <Button type="button" variant="outline" className="max-lg:hidden" onClick={data.refresh} disabled={data.loading}>
        <Icon name="refresh" className="h-3.5 w-3.5" />Actualizar
      </Button>
      {canManage && <Button type="button" variant="outline" onClick={() => setCombosOpen(true)}>Combos</Button>}
      {esOwner && !esDemo && <ImportarProductos onImportada={data.refresh} />}
    </BarraModulo>

    {/* #256: métricas con alcance explícito (lo cargado no se mezcla). */}
    <ResumenMetricas
      testId="resumen-productos"
      items={[
        { titulo: 'Productos', valor: data.rows.length, alcance: 'En pantalla', nota: `${rows.length} visibles` },
        { titulo: 'En stock', valor: enStock, alcance: 'En pantalla' },
        { titulo: 'Agotados', valor: agotados, alcance: 'En pantalla', tono: agotados > 0 ? 'text-warn' : 'text-ok' },
        ...(hayCosto ? [{ titulo: 'Valor a costo', valor: gs(valorCosto), alcance: 'En pantalla' }] : []),
      ]}
    />

    <div className="prod-barra flex flex-wrap items-center gap-2" data-testid="productos-barra-filtros">
      <form className="flex min-w-[220px] flex-1 gap-2" onSubmit={(event) => { event.preventDefault(); setSearch(busquedaDiferida.trim()) }}>
        <div className="relative min-w-0 flex-1">
          <SearchField
            ref={searchRef}
            ariaLabel="Buscar productos"
            placeholder="Nombre o SKU"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Button>Buscar</Button>
        {/* En celular «Actualizar» va junto a Buscar (no solo en una fila). */}
        <Button type="button" variant="outline" className="lg:hidden" aria-label="Actualizar" title="Actualizar" onClick={data.refresh} disabled={data.loading}><Icon name="refresh" className="h-4 w-4" /></Button>
      </form>
      <div className="flex w-full min-w-0 items-center gap-2 lg:contents"><Select aria-label="Filtrar por categoría" className="w-auto min-w-0 flex-1 lg:flex-none" value={categoria} onChange={(event) => setCategoria(event.target.value)}><option value="todas">Todas las categorías</option>{categorias.map(item => <option key={item} value={item}>{item}</option>)}</Select>
      <Select aria-label="Filtrar por condición" className="w-auto min-w-0 flex-1 lg:flex-none" value={condicion} onChange={(event) => setCondicion(event.target.value)}><option value="todas">Nueva y seminueva</option><option value="NEW">Nuevos</option><option value="USED">Seminuevos</option><option value="REFURBISHED">Reacondicionados</option></Select>
      <button type="button" onClick={() => setSoloStock(value => !value)} className={cn('min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition lg:min-h-9', soloStock ? 'border-ok/40 bg-ok/10 text-ok' : 'border-ink-500 text-mute hover:border-fono hover:text-fore')}>Con stock</button></div>
      {!movil && <ListGridToggle value={vista} onChange={cambiarVista} />}
    {chipsAcc.length > 0 && (
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por tipo de accesorio" data-testid="chips-accesorio">
        {[{ clave: 'todas', label: 'Todos', icon: 'grid' }, ...chipsAcc].map((chip) => (
          <button key={chip.clave} type="button" aria-pressed={accesorio === chip.clave} onClick={() => setAccesorio(chip.clave)} className={cn('inline-flex min-h-11 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition lg:min-h-8', accesorio === chip.clave ? 'border-fono/50 bg-fono/15 text-fono-light' : 'border-ink-500 text-mute hover:border-fono hover:text-fore')}>
            <Icon name={chip.icon} className="h-3.5 w-3.5" />{chip.label}{chip.cantidad != null && <span className="tabular-nums opacity-70">{chip.cantidad}</span>}
          </button>
        ))}
      </div>
    )}
    </div>
    <SellerFeedback {...data} empty={!rows.length} />
    <BarraLote cantidad={seleccionados.length} onLimpiar={() => setSeleccionados([])}>
      <button type="button" className="min-h-11 rounded-lg border border-ink-500 px-2 py-1 text-xs font-semibold transition hover:text-fore lg:min-h-0" onClick={() => setEtiquetasOpen(true)}>Etiquetas</button>
      <button type="button" className="min-h-11 rounded-lg border border-ink-500 px-2 py-1 text-xs font-semibold transition hover:text-fore lg:min-h-0" onClick={() => setPreviewPrecios(true)} data-testid="copiar-precios">Copiar precios</button>
      <button type="button" className="min-h-11 rounded-lg border border-ink-500 px-2 py-1 text-xs font-semibold transition hover:text-fore lg:min-h-0" onClick={exportarSeleccionados}>Exportar CSV</button>
    </BarraLote>
    {!data.loading && !data.error && rows.length > 0 && vista === 'list' && <div className="min-w-0" data-testid="catalogo-tabla">
      <div className={cn(mayoristas ? GRID_CATALOGO : GRID_CATALOGO_SIN_MAYORISTA, 'px-3.5 pb-2 pt-1')}>
        <label className="flex h-11 w-11 items-center justify-center"><input type="checkbox" className="h-4 w-4 accent-fono" aria-label="Seleccionar visibles" title="Seleccionar visibles" checked={ordenadas.length > 0 && seleccionados.length === ordenadas.length} onChange={() => setSeleccionados((actuales) => seleccionarTodos(ordenadas, actuales))} /></label>
        {encabezado('producto', 'Producto')}
        {encabezado('categoria', 'Categoría')}
        {encabezado('condicion', 'Condición')}
        {encabezado('sku', 'SKU')}
        {mayoristas && encabezado('mayorista', 'Mayorista', 'hidden justify-end xl:flex')}
        {encabezado('usd', 'USD', 'hidden justify-end xl:flex')}
        {encabezado('precio', 'Precio', 'justify-end')}
        {encabezado('stock', 'Stock', 'justify-end')}
      </div>
      <div className="space-y-1">{ordenadas.map((row) => <FilaProducto mayoristas={mayoristas} key={row.id} row={row} onClick={() => setSeleccion(row)} seleccionado={seleccionados.includes(row.id)} onAlternar={() => setSeleccionados((actuales) => alternarId(actuales, row.id))} colores={colores} />)}</div>
    </div>}
    {!data.loading && !data.error && vista === 'grid' && <div className={cn('grid grid-cols-1 gap-2 md:grid-cols-2 min-[1200px]:grid-cols-3', movil && 'gap-2')}>{rows.map((row) => <TarjetaProducto mayoristas={mayoristas} key={row.id} row={row} onClick={() => setSeleccion(row)} />)}</div>}
    {!data.loading && !data.error && data.hayMas && <div className="flex justify-center pt-1"><button type="button" disabled={data.cargandoMas} onClick={data.cargarMas} className="min-h-11 lg:min-h-0 rounded-lg border border-ink-500 px-4 py-2 text-xs font-semibold text-mute transition hover:border-fono hover:text-fore disabled:opacity-60">{data.cargandoMas ? 'Cargando…' : 'Cargar más productos'}</button></div>}
    <ComboManager open={combosOpen} onClose={() => setCombosOpen(false)} />
    <EtiquetasProductoModal open={etiquetasOpen} onClose={() => setEtiquetasOpen(false)} productos={rows} seleccionInicial={seleccionados} />
    {/* #307: copiar precios muestra antes lo que se copia; nada sobrescribe sin preview. */}
    <Modal open={previewPrecios} onClose={() => setPreviewPrecios(false)} title="Copiar precios" size="amplio">
      <div className="space-y-3">
        <p className="text-sm text-mute">Se copiará al portapapeles el nombre, el precio y el stock de los productos seleccionados:</p>
        <div className="max-h-72 overflow-y-auto rounded-xl border border-ink-600" data-testid="preview-precios">
          {elegidos().map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-3 border-b border-ink-600/60 px-3.5 py-2 text-xs last:border-0">
              <span className="min-w-0 truncate" title={row.name}>{row.name}</span>
              <span className="shrink-0 tabular-nums">{precio(row) > 0 ? gs(precio(row)) : 'sin precio'} <span className="text-mute">· stock {Number(row.stock || 0)}</span></span>
            </div>
          ))}
        </div>
        <div className={PIE_ACCIONES}>
          <Button type="button" variant="ghost" onClick={() => setPreviewPrecios(false)}>Cancelar</Button>
          <Button type="button" onClick={copiarPrecios} data-testid="preview-precios-copiar">Copiar</Button>
        </div>
      </div>
    </Modal>
    {seleccion && <ProductoDetalle key={seleccion.id} product={seleccion} posicion={indiceSeleccion >= 0 ? `${indiceSeleccion + 1} de ${ordenadas.length}` : undefined} onAnterior={indiceSeleccion > 0 ? () => setSeleccion(ordenadas[indiceSeleccion - 1]) : undefined} onSiguiente={indiceSeleccion >= 0 && indiceSeleccion < ordenadas.length - 1 ? () => setSeleccion(ordenadas[indiceSeleccion + 1]) : undefined} canManage={canManage} esDemo={esDemo} onClose={() => setSeleccion(null)} onChanged={data.refresh} onSell={vender} />}
  </div></SellerSection>
}
