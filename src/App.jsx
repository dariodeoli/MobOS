import { lazy, Suspense, useEffect } from 'react'
import LoadingScreen from '@/components/app/LoadingScreen'
import AvisoVersion from '@/components/app/AvisoVersion'
import { flagsV2, rutaV2 } from '@/lib/flags'
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { publicUrls, rutaInterna } from '@/lib/urls'
import { SesionProvider, useSesion } from '@/lib/sesion'
import { puedeVerificarPagos } from '@/lib/verificacionPagos'
import { Button, ToastProvider } from '@/components/ui'
import Icon from '@/components/shared/Icon'
import Login from '@/pages/Login'
import { applyPageMetadata } from '@/lib/seo'
import DemoAccess from '@/pages/DemoAccess'
import { DESTINO_LEGADO } from '@/lib/rutas'
import AvisoMetricas from '@/components/app/AvisoMetricas'
import TraficoSitio from '@/components/app/TraficoSitio'
import { isNativeIOS } from '@/lib/plataforma'
import PuertaNativa from '@/components/nativo/PuertaNativa'
import McpAutorizar from '@/components/auth/McpAutorizar'

// Rutas secundarias en lazy: su código baja solo cuando se navega a ellas.
const Landing = lazy(() => import('@/pages/Landing'))
const LegalPublica = lazy(() => import('@/pages/LegalPublica'))
const Status = lazy(() => import('@/pages/Status'))
const RecuperarContrasena = lazy(() => import('@/pages/RecuperarContrasena'))
const PortalClientesEntrada = lazy(() => import('@/pages/PortalClientesEntrada'))
const RecuperarEmpresa = lazy(() => import('@/pages/RecuperarEmpresa'))
const OpsPreview = lazy(() => import('@/pages/OpsPreview'))
// Preview de diseño (#279): A3/A5 del plan #250, solo DEV.
const PreviewDiseno = lazy(() => import('@/pages/preview/PreviewDiseno'))
// Biblioteca de objetos: ruta /biblioteca solo para el dueño (docs/PLANTILLA-OBJETOS.md).
const Biblioteca = lazy(() => import('@/pages/preview/BibliotecaUI'))
let BibliotecaUI
if (import.meta.env.DEV) BibliotecaUI = lazy(() => import('@/pages/preview/BibliotecaUI'))
// Bloques compartidos del rediseño (docs/PANTALLAS.md): solo DEV, para el spec de layout.
const BloquesPreview = lazy(() => import('@/pages/preview/BloquesPreview'))
// #247: rutas pesadas fuera del arranque. El panel (todas las secciones), el
// reparto y las páginas públicas cargan su chunk recién al entrar; el login y
// la demo quedan en el chunk de entrada.
const PanelVendedor = lazy(() => import('@/pages/PanelVendedor'))
const PanelDelivery = lazy(() => import('@/pages/PanelDelivery'))
const PedidoPublico = lazy(() => import('@/pages/PedidoPublico'))
const CarritoPublico = lazy(() => import('@/pages/CarritoPublico'))
const InformePublico = lazy(() => import('@/pages/InformePublico'))
const GarantiaPublica = lazy(() => import('@/pages/GarantiaPublica'))
const PoliticasPublicas = lazy(() => import('@/pages/PoliticasPublicas'))
const CotizacionPublica = lazy(() => import('@/pages/CotizacionPublica'))
const CuentaPublica = lazy(() => import('@/pages/CuentaPublica'))
const PortalCliente = lazy(() => import('@/pages/PortalCliente'))
const RemitoPublico = lazy(() => import('@/pages/RemitoPublico'))
const AlternativaPublica = lazy(() => import('@/pages/AlternativaPublica'))
// QR impresos (#97/#203): la etiqueta de góndola abre /producto/<sku> y el
// ticket de prueba, /prueba. Viven fuera del panel y caen al login si no hay
// sesión (cada página lo avisa a su manera).
const ProductoPublico = lazy(() => import('@/pages/ProductoPublico'))
const PruebaImpresion = lazy(() => import('@/pages/PruebaImpresion'))
const AceptarInvitacion = lazy(() => import('@/pages/AceptarInvitacion'))
const VerificarCorreo = lazy(() => import('@/pages/VerificarCorreo'))
// Panel del dueño de la plataforma: layout propio, fuera de la app de las
// empresas. Solo se dibuja si el API confirma el acceso; si no, vuelve a «/».
const SuperadminLayout = lazy(() => import('@/pages/superadmin/SuperadminLayout'))
const SuperadminResumen = lazy(() => import('@/pages/superadmin/Resumen'))
const SuperadminEmpresas = lazy(() => import('@/pages/superadmin/Empresas'))
const SuperadminUsuarios = lazy(() => import('@/pages/superadmin/Usuarios'))
const SuperadminTrafico = lazy(() => import('@/pages/superadmin/Trafico'))
const SuperadminCreditosImei = lazy(() => import('@/pages/superadmin/CreditosImei'))

// El usuario existe pero nadie lo sumó todavía a una tienda. Pasa cuando el
// dueño crea la cuenta y aún no la asignó a su empresa.
function SinEmpresa() {
  const { sesion, salir } = useSesion()
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper p-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-fono/15">
        <Icon name="store" className="h-5 w-5 text-fono-light" />
      </div>
      <div>
        <h1 className="text-lg font-semibold text-fore">Todavía no estás en ninguna tienda</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-mute">
          Tu cuenta <strong className="text-fore">{sesion?.correo}</strong> está creada, pero el
          dueño de la tienda todavía no te sumó al equipo. Pedile que te agregue con este mismo
          correo.
        </p>
      </div>
      <Button variant="outline" onClick={salir}>
        Salir
      </Button>
    </div>
  )
}

// Mientras el API resuelve si hay sesión no se decide nada: si mandáramos
// al login en ese instante, al recargar la página te sacaría siempre.
function Cargando() {
  return <LoadingScreen />
}

// Espera breve mientras una ruta secundaria descarga su código.
function PaginaCargando() {
  return <LoadingScreen mensaje="Cargando…" />
}

// Ruta de vuelta post-login (#248): la arma el redirect de las áreas
// protegidas y solo se aceptan rutas internas ("/…", nunca "//host").
function volverSeguro(valor) {
  return rutaInterna(valor)
}

function rutaLogin(ubicacion) {
  if (ubicacion.pathname === '/login') return '/login'
  const destino = `${ubicacion.pathname}${ubicacion.search}${ubicacion.hash}`
  // La raíz no necesita vuelta: al entrar se resuelve por rol.
  if (destino === '/') return '/login'
  return `/login?volver=${encodeURIComponent(destino)}`
}

// El login solo tiene sentido si NO hay sesión; si ya entraste, al panel.
function SoloFuera() {
  const { estado } = useSesion()
  const { search } = useLocation()
  if (estado === 'cargando') return <Cargando />
  // `volver` lo arma el redirect de las áreas protegidas; `next` viene de los enlaces públicos
  // (enlaceLogin). Con la sesión recuperada tarde, Login ya no llega a montarse: se respeta acá.
  if (estado === 'dentro') {
    const params = new URLSearchParams(search)
    return <Navigate to={volverSeguro(params.get('volver')) || rutaInterna(params.get('next')) || '/'} replace />
  }
  if (estado === 'sinEmpresa') return <SinEmpresa />
  return <Login />
}

function Protegida({ children }) {
  const { estado } = useSesion()
  const ubicacion = useLocation()
  if (estado === 'cargando') return <Cargando />
  // Sin sesión, al login con la vuelta post-login (#248). La demo pública
  // (#192) se entra solo a propósito, desde /demo.
  if (estado === 'fuera') return <Navigate to={rutaLogin(ubicacion)} replace />
  if (estado === 'sinEmpresa') return <SinEmpresa />
  return children
}

function SoloPropietario({ children }) {
  const { estado, sesion } = useSesion()
  const ubicacion = useLocation()
  if (estado === 'cargando') return <Cargando />
  if (estado === 'fuera') return <Navigate to={rutaLogin(ubicacion)} replace />
  if (estado === 'sinEmpresa') return <SinEmpresa />
  if (!sesion?.esPropietario) return <Navigate to="/" replace />
  return children
}

// Abastecimiento: el dueño y el rol Compras (lo que falta comprar, compras,
// lotes y recepción). El resto de los roles vuelve al inicio.
function SoloAbastecimiento({ children }) {
  const { estado, sesion } = useSesion()
  const ubicacion = useLocation()
  if (estado === 'cargando') return <Cargando />
  if (estado === 'fuera') return <Navigate to={rutaLogin(ubicacion)} replace />
  if (estado === 'sinEmpresa') return <SinEmpresa />
  if (!sesion?.esPropietario && sesion?.rol !== 'COMPRAS') return <Navigate to="/" replace />
  return children
}

// Finanzas: el dueño la ve completa; gerente y caja entran solo a «Verificación»
// (el panel les deja esa pestaña). El resto de los roles vuelve al inicio.
function SoloFinanzas({ children }) {
  const { estado, sesion } = useSesion()
  const ubicacion = useLocation()
  if (estado === 'cargando') return <Cargando />
  if (estado === 'fuera') return <Navigate to={rutaLogin(ubicacion)} replace />
  if (estado === 'sinEmpresa') return <SinEmpresa />
  if (!sesion?.esPropietario && !puedeVerificarPagos(sesion?.rol)) return <Navigate to="/" replace />
  return children
}

function InicioPorRol() {
  const { sesion } = useSesion()
  // El dueño entra a la lectura diaria del negocio; quien vende entra directo
  // al POS; el técnico a su taller y el repartidor a su reparto.
  if (sesion?.rol === 'TECNICO') return <Navigate to="/servicio" replace />
  if (sesion?.rol === 'REPARTIDOR') return <Navigate to="/delivery/repartos" replace />
  if (sesion?.rol === 'COMPRAS') return <Navigate to="/abastecimiento" replace />
  return <Navigate to={sesion?.esPropietario ? "/resumen" : "/pos"} replace />
}

// Conserva enlaces anteriores: /control/<tab> apunta a la URL nueva.
function ControlRedirect() {
  const { tab } = useParams()
  return <Navigate to={DESTINO_LEGADO[tab || 'resumen'] || DESTINO_LEGADO['']} replace />
}

// Conserva enlaces anteriores: toda la operación vive en slugs planos
// (/pos, /pedidos, /configuracion/…) y las URLs viejas redirigen una sola vez.
function PosRedirect() {
  const { vista, orderId } = useParams()
  const { search, hash } = useLocation()
  const destino = DESTINO_LEGADO[vista || ''] || DESTINO_LEGADO['']
  const detalle = orderId && destino === '/pedidos' ? `/${encodeURIComponent(orderId)}` : ''
  return <Navigate to={`${destino}${detalle}${search}${hash}`} replace />
}

// Stock absorbió Inventario: /inventario/<pestaña> redirige a /stock/<pestaña>
// conservando la pestaña, el query y el hash (Resumen, Documentación, Config y
// las notificaciones guardadas siguen abriendo su vista).
function InventarioRedirect() {
  const { seccion } = useParams()
  const { search, hash } = useLocation()
  const destino = seccion ? `/stock/${encodeURIComponent(seccion)}` : '/stock'
  return <Navigate to={`${destino}${search}${hash}`} replace />
}

// El slug viejo /ventas (#116) sigue funcionando: redirige al POS conservando
// el query y el hash.
function VentasRedirect() {
  const { search, hash } = useLocation()
  return <Navigate to={`/pos${search}${hash}`} replace />
}

function AreaProtegida({ owner = false, children }) {
  return owner ? <SoloPropietario>{children}</SoloPropietario> : <Protegida>{children}</Protegida>
}

// Los enlaces viejos del pedido (/p/<token> y /pedido/<token>) siguen abriendo:
// se redirigen a la canónica /pedidos/<token> conservando el token (#197). En
// el host de la app el destino es el portal de clientes para no chocar con la
// ruta interna /pedidos/:orderId.
function RedirigirPedidoPublico({ externo = false, mismo = false }) {
  const { token } = useParams()
  const { search, hash } = useLocation()
  // El fragmento viaja con el enlace: el seguimiento de la demo (#d=…) lo necesita.
  const destino = `/pedidos/${encodeURIComponent(token || '')}${search || ''}${hash || ''}`
  if (externo) return <Navigate to={`${publicUrls.clientPortal}${destino}`} replace />
  if (mismo) return <Navigate to={destino} replace />
  // Dev, localhost y e2e: la página se abre en el mismo origen (sin canónica).
  return <PedidoPublico />
}

function MetadatosPagina({ publicPage = false, clientPortal = false }) {
  const { pathname } = useLocation()

  useEffect(() => {
    applyPageMetadata({ pathname, publicPage, clientPortal })
  }, [clientPortal, publicPage, pathname])

  return null
}

function RedireccionDominio({ destino }) {
  useEffect(() => {
    window.location.replace(destino)
  }, [destino])

  return (
    <div className="flex min-h-dvh items-center justify-center bg-paper p-6 text-center text-sm text-mute">
      Redirigiendo a MobOS…
    </div>
  )
}

export default function App() {
  const host = typeof window !== 'undefined' ? window.location.hostname : ''
  const dominioAnterior = {
    'controlaria.online': 'https://moboss.online',
    'www.controlaria.online': 'https://moboss.online',
    'app.controlaria.online': 'https://app.moboss.online',
  }[host]
  if (dominioAnterior) {
    const ruta = `${window.location.pathname}${window.location.search}${window.location.hash}`
    return <RedireccionDominio destino={`${dominioAnterior}${ruta}`} />
  }

  // Infraestructura F3 (#241): `/ops-preview` (dev o VITE_OPS_PREVIEW=1) y la
  // ruta real `/ops` (solo con VITE_OPS_V2=1, ya con datos reales). Fuera del
  // menú hasta la aprobación del piloto; la lógica vive en `lib/flags.js`.
  const vistaOps = rutaV2(window.location.pathname, flagsV2({ dev: import.meta.env.DEV, env: import.meta.env }))
  // El tablero real (`activo`) vive dentro del panel (mismo shell, ruta /ops);
  // solo la vista previa con datos ficticios sigue siendo una página aparte.
  if (vistaOps === 'preview') {
    const PaginaOps = OpsPreview
    return (
      <>
        <MetadatosPagina />
        <Suspense fallback={<PaginaCargando />}><PaginaOps /></Suspense>
      </>
    )
  }

  // Preview de diseño (#279): pantallas A3/A5 del plan #250, solo DEV.
  const disenoPreview = import.meta.env.DEV && window.location.pathname.startsWith('/diseno-')
  if (disenoPreview) {
    return (
      <>
        <MetadatosPagina />
        <Suspense fallback={<PaginaCargando />}><PreviewDiseno /></Suspense>
      </>
    )
  }

  // Catálogo local de la biblioteca de UI (#538): solo desarrollo; la página
  // no forma parte de las rutas, menús ni compilación de producción.
  if (import.meta.env.DEV && window.location.pathname === '/biblioteca-ui') {
    return <Suspense fallback={<PaginaCargando />}><BibliotecaUI /></Suspense>
  }

  if (import.meta.env.DEV && window.location.pathname === '/bloques-preview') {
    return <Suspense fallback={<PaginaCargando />}><BloquesPreview /></Suspense>
  }

  const landingPreview = import.meta.env.DEV && window.location.pathname === '/landing-preview'
  // #295: en dev/local la página pública de estado se previsualiza en
  // `/status-preview` (el host real solo existe en producción).
  const statusPreview = import.meta.env.DEV && window.location.pathname === '/status-preview'
  const landing = ['moboss.online', 'www.moboss.online'].includes(host) || landingPreview || statusPreview
  const status = typeof window !== 'undefined' && (window.location.pathname === '/status' || statusPreview)
  // Privacidad y Términos viven en el host público (#322) junto a la landing.
  const legal = typeof window !== 'undefined' && ['/privacidad', '/terminos', '/soporte'].includes(window.location.pathname)
  // Solo la app publicada redirige los enlaces viejos al subdominio canónico;
  // en dev/local se abre la página acá mismo (#197).
  const canonicoPedido = ['app.moboss.online', 'www.app.moboss.online'].includes(host)
  if (landing) return <><MetadatosPagina publicPage /><TraficoSitio kind="landing" /><AvisoMetricas /><Suspense fallback={<PaginaCargando />}>{status ? <Status /> : legal ? <LegalPublica /> : <Landing />}</Suspense></>

  const clientPortalPreview = import.meta.env.DEV && window.location.pathname === '/clientes-preview'
  const clientPortal = ['clientes.moboss.online', 'www.clientes.moboss.online'].includes(host) || clientPortalPreview
  if (clientPortal) {
    return (
      <>
        <MetadatosPagina publicPage clientPortal />
        <Suspense fallback={<PaginaCargando />}>
          <Routes>
            <Route path="/" element={<PortalClientesEntrada />} />
            <Route path="/cuenta/:token" element={<CuentaPublica />} />
            <Route path="/portal/:token" element={<PortalCliente />} />
            <Route path="/pedidos/:token" element={<PedidoPublico />} />
            <Route path="/pedido/:token" element={<RedirigirPedidoPublico mismo />} />
            <Route path="/p/:token" element={<RedirigirPedidoPublico mismo />} />
            <Route path="/carrito/:token" element={<CarritoPublico />} />
            <Route path="/garantia/:token" element={<GarantiaPublica />} />
            <Route path="/u/:serial" element={<InformePublico />} />
            <Route path="/cotizacion/:token" element={<CotizacionPublica />} />
            <Route path="/remito/:token" element={<RemitoPublico />} />
            {/* Políticas públicas de cada empresa (#433). */}
            <Route path="/p/:slug/politicas" element={<PoliticasPublicas />} />
            <Route path="/p/:slug/politicas/:tipo" element={<PoliticasPublicas />} />
            <Route path="/:slug/politicas" element={<PoliticasPublicas />} />
            <Route path="/:slug/politicas/:tipo" element={<PoliticasPublicas />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </>
    )
  }
  return (
    <SesionProvider>
      {/* Demo: las acciones se aplican en pantalla; el aviso vive en el chip «Demo · se reinicia al salir» de la cabecera, no en cada toast. */}
      <ToastProvider>
        <MetadatosPagina />
        <TraficoSitio kind="demo" />
        <AvisoMetricas soloDemo />
        {/* App de iPhone: la UI viaja empaquetada, no hay «versión nueva» web. */}
        {isNativeIOS() ? <PuertaNativa /> : <AvisoVersion />}
        <Suspense fallback={<PaginaCargando />}>
        <Routes>
          <Route path="/demo" element={<DemoAccess />} />
          <Route path="/login" element={<SoloFuera />} />
          <Route path="/mcp/autorizar" element={<McpAutorizar />} />
          {/* Públicas informativas de la landing (#322). */}
          <Route path="/privacidad" element={<LegalPublica />} />
          <Route path="/terminos" element={<LegalPublica />} />
          <Route path="/soporte" element={<LegalPublica />} />
          <Route path="/restablecer-contrasena/:token?" element={<RecuperarContrasena />} />
          <Route path="/recuperar-empresa" element={<RecuperarEmpresa />} />
          <Route path="/aceptar-invitacion/:token?" element={<AceptarInvitacion />} />
          <Route path="/verificar-correo/:token?" element={<VerificarCorreo />} />
          <Route path="/pedido/:token" element={<RedirigirPedidoPublico externo={canonicoPedido} />} />
          <Route path="/p/:token" element={<RedirigirPedidoPublico externo={canonicoPedido} />} />
          <Route path="/carrito/:token" element={<CarritoPublico />} />
          <Route path="/garantia/:token" element={<GarantiaPublica />} />
          <Route path="/u/:serial" element={<InformePublico />} />
          <Route path="/cotizacion/:token" element={<CotizacionPublica />} />
          <Route path="/cuenta/:token" element={<CuentaPublica />} />
          <Route path="/portal/:token" element={<PortalCliente />} />
          <Route path="/remito/:token" element={<RemitoPublico />} />
          <Route path="/p/:slug/politicas" element={<PoliticasPublicas />} />
          <Route path="/p/:slug/politicas/:tipo" element={<PoliticasPublicas />} />
          <Route path="/:slug/politicas" element={<PoliticasPublicas />} />
          <Route path="/:slug/politicas/:tipo" element={<PoliticasPublicas />} />
          {/* A5 (#279): el cliente aprueba la alternativa de una variante agotada. */}
          <Route path="/alternativa/:token" element={<AlternativaPublica />} />
          {/* QR impresos (ver src/lib/printing/qr.js): la etiqueta de góndola
              apunta a /producto/<sku> y el ticket de prueba a /prueba. Antes
              caían al catch-all y terminaban en el login. */}
          <Route path="/producto/:sku" element={<ProductoPublico />} />
          <Route path="/prueba" element={<PruebaImpresion />} />
          <Route path="/superadmin" element={<SuperadminLayout />}>
            <Route index element={<SuperadminResumen />} />
            <Route path="empresas" element={<SuperadminEmpresas />} />
            <Route path="usuarios" element={<SuperadminUsuarios />} />
            <Route path="trafico" element={<SuperadminTrafico />} />
            <Route path="verificaciones-imei" element={<SuperadminCreditosImei />} />
            <Route path="*" element={<Navigate to="/superadmin" replace />} />
          </Route>
          <Route
            path="/"
            element={
              <Protegida>
                <InicioPorRol />
              </Protegida>
            }
          />
          {/* Vistas planas del panel: slugs simples y profesionales (#116).
              El pedido individual vive en la URL por su id interno: el código
              comercial (MOB-#0001) es solo para humanos y puede cambiar. */}
          <Route path="/pos" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          {/* El slug viejo /ventas (#116) redirige al POS. */}
          <Route path="/ventas" element={<AreaProtegida><VentasRedirect /></AreaProtegida>} />
          <Route path="/pedidos/:orderId?" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/delivery" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          {/* Panel del repartidor: pedidos asignados y rendiciones (#179). */}
          <Route path="/delivery/repartos" element={<AreaProtegida><PanelDelivery /></AreaProtegida>} />
          <Route path="/delivery/rendiciones" element={<AreaProtegida><PanelDelivery /></AreaProtegida>} />
          <Route path="/clientes" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/productos" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/promociones" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/campanas" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/precios" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          {/* Abastecimiento F1 (#254): panel «Por comprar» (dueño/gerencia). */}
          <Route path="/abastecimiento" element={<SoloAbastecimiento><PanelVendedor /></SoloAbastecimiento>} />
          {/* Abastecimiento F2: compras del Centro (líneas, IMEI y cancelación). */}
          <Route path="/compras-centro" element={<SoloAbastecimiento><PanelVendedor /></SoloAbastecimiento>} />
          {/* Abastecimiento F3/F5: preparar la compra (IMEI), preparar el lote (IMEI diferido) y recibir el lote. */}
          <Route path="/preparacion" element={<SoloAbastecimiento><PanelVendedor /></SoloAbastecimiento>} />
          <Route path="/preparar-lote" element={<SoloAbastecimiento><PanelVendedor /></SoloAbastecimiento>} />
          <Route path="/recepcion" element={<SoloAbastecimiento><PanelVendedor /></SoloAbastecimiento>} />
          {/* Abastecimiento F6 (#250): métricas de proveedores, tránsito y atrasos. */}
          <Route path="/metricas" element={<SoloAbastecimiento><PanelVendedor /></SoloAbastecimiento>} />
          <Route path="/cotizaciones" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/plantillas" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/trade-in" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/compras" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/servicio" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/garantias" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/autorizaciones" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          {/* Asistencia: mi jornada la marca todo el equipo; el tablero es del dueño. */}
          <Route path="/jornada" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/asistencia" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          <Route path="/ops" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/resumen" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          {/* #251: el menú dice «Inicio»; /inicio es alias de la ruta canónica. */}
          <Route path="/inicio" element={<Navigate to="/resumen" replace />} />
          {/* Apartados con pestañas: cada subpágina es un slug hijo recuperable
              (/configuracion/negocio, /analisis/reportes, /finanzas/caja,
              /stock/unidades…). */}
          <Route path="/configuracion/:seccion?" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          {/* Ayuda (Documentación interna) sale del shell, no de Configuración:
              la ve todo el equipo (es la guía de la operación, no un ajuste). */}
          <Route path="/ayuda/:seccion?" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          {/* Mi cuenta (#253): la superficie personal de cualquier rol (perfil,
              preferencias y sesiones propias). El dueño la ve además como
              pestaña de Configuración (su lugar en la IA de 7 grupos). */}
          <Route path="/mi-cuenta" element={<AreaProtegida><PanelVendedor /></AreaProtegida>} />
          <Route path="/analisis/:seccion?" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          <Route path="/finanzas/:seccion?" element={<SoloFinanzas><PanelVendedor /></SoloFinanzas>} />
          <Route path="/stock/:seccion?" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          <Route path="/inventario/:seccion?" element={<AreaProtegida owner><InventarioRedirect /></AreaProtegida>} />
          <Route path="/control/:tab?" element={<AreaProtegida owner><ControlRedirect /></AreaProtegida>} />
          {/* Enlaces guardados: /pos/<vista> y /tradein redirigen al slug nuevo. */}
          <Route path="/pos/:vista/:orderId?" element={<AreaProtegida><PosRedirect /></AreaProtegida>} />
          <Route path="/celulares" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          <Route path="/comparador" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          {/* #303: Centro de Control (lista por modelo y fotos del comparador). */}
          <Route path="/centro-control" element={<AreaProtegida owner><PanelVendedor /></AreaProtegida>} />
          {/* Biblioteca de objetos: catálogo visual interno, solo dueño. */}
          <Route path="/biblioteca" element={<AreaProtegida owner><Biblioteca /></AreaProtegida>} />
          <Route path="/tradein" element={<Navigate to="/trade-in" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
                    <Route path="/u/:serial" element={<InformePublico />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </SesionProvider>
  )
}
