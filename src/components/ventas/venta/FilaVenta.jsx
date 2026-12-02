import FotoProducto from '@/components/shared/FotoProducto'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Badge, Input, MoneyInput, Select } from '@/components/ui'
import { ConfirmDialog } from '@/components/shared/popupKit'
import Icon from '@/components/shared/Icon'
import PercentField from '@/components/shared/PercentField'
import { api } from '@/lib/api/client'
import { quoteDemoPromotion } from '@/lib/demoPromotions'
import { gs } from '@/utils/calculos'
import { serialEnmascarado } from '@/utils/serial'
import { avisoQuedan } from '@/lib/posRetencion'
import ChipApartado from './ChipApartado'
import { LIMITE_MONTO_VENTAS, montoUsd } from '@/utils/moneda'
import { ROTULO_DATO } from '@/components/shared/tabla'
import { TONOS } from '@/lib/estadoEquipo'
import { cn } from '@/lib/utils'
import IconoCategoria from '@/components/shared/IconoCategoria'
import { Minus, Plus } from 'lucide-react'

// Fila editable de la venta (#225, colapso máximo #243): la línea colapsada
// muestra solo lo esencial — foto/ícono, nombre, estado del IMEI y total de la
// línea (con el descuento individual visible, #148 §5) —; cantidad, precio de
// venta, variantes, descuento, cupón, stock y las acciones (quitar IMEI,
// eliminar) viven detrás del chevron.
export default function FilaVenta({
  item,
  producto,
  variantes = [],
  puedeDescontar,
  esDemo,
  guardando,
  precioDe,
  onEditar,
  onQuitar,
  onImei,
}) {
  const [abierta, setAbierta] = useState(false)
  const [cuponAbierto, setCuponAbierto] = useState(Boolean(item.couponCode))
  const [cupon, setCupon] = useState('')
  const [cuponBusy, setCuponBusy] = useState(false)
  const [cuponError, setCuponError] = useState('')
  const [confirmarQuitar, setConfirmarQuitar] = useState(false)

  // Imagen/modelo/capacidad/stock de la ficha viva del producto (el nombre, el
  // precio y los seriales vienen congelados en la línea).
  const imagen = producto?.thumbUrl || producto?.imageUrl || producto?.imagen || producto?.imagenes?.[0] || ''
  const modelo = producto?.model || producto?.modelo || ''
  const capacidad = producto?.capacity || producto?.capacidad || ''
  const stock = Number(producto?.stock)
  // El stock contador no aplica a los equipos serializados: su disponibilidad
  // es la de las unidades del picker (si no hay, se marca «sobre pedido»).
  const agotado = Number.isFinite(stock) && stock <= 0 && !item.sobrePedido && !item.requiereSerie
  const cantidad = Math.max(1, Number(item.quantity) || 1)
  const precio = Number(item.precio) || 0
  const lista = Number(item.precioListaValor ?? producto?.precioVenta) || 0
  const descuentoLinea =
    Number(item.descuentoPct || 0) > 0
      ? Math.round((precio * cantidad * Number(item.descuentoPct)) / 100)
      : Math.min(Number(String(item.descuento || '').replace(/\D/g, '')) || 0, precio * cantidad)
  const ahorroLista = lista > precio ? (lista - precio) * cantidad : 0
  const total = precio * cantidad - descuentoLinea
  const tieneImei = (item.serials?.length || 0) > 0
  // Estado de la línea (#241): el acento izquierdo y los chips dicen de un
  // vistazo qué necesita. Tonos de `lib/estadoEquipo` (los mismos del chip),
  // sin colores nuevos.
  const estadoFila = agotado
    ? 'agotado'
    : item.sobrePedido && item.enTransito
      ? 'en-transito'
      : item.sobrePedido
        ? 'sobre-pedido'
      : item.requiereSerie && !tieneImei
        ? 'falta-imei'
        : tieneImei && item.reservado
          ? 'reservado'
          : 'listo'
  const ACENTO = {
    listo: 'border-l-ok/60',
    'falta-imei': 'border-l-warn/70',
    reservado: 'border-l-info/70',
    agotado: 'border-l-bad/70',
    'sobre-pedido': 'border-l-info/40',
    // #309: reserva anticipada de un lote que llega.
    'en-transito': 'border-l-info/60',
  }
  const ESTADO_IMEI = tieneImei
    ? (item.reservado ? { tono: 'info', icono: 'clock', title: 'Reservado · cambiá o quitá el IMEI' } : { tono: 'ok', icono: 'box', title: 'Cambiar IMEI' })
    : { tono: 'warn', icono: 'box', title: 'Falta elegir IMEI' }

  async function aplicarCupon() {
    const code = cupon.trim()
    if (!code || !producto || cuponBusy) return
    setCuponBusy(true); setCuponError('')
    try {
      const quote = esDemo
        ? quoteDemoPromotion(producto, cantidad, code)
        : await api.post('/api/promotions/quote', { productId: producto.id, quantity: cantidad, couponCode: code })
      onEditar({ precio: Number(quote.unitPricePyg) || 0, couponCode: quote.couponCode })
      setCupon('')
    } catch (cause) {
      setCuponError(cause?.message || 'No se pudo aplicar el cupón.')
    } finally {
      setCuponBusy(false)
    }
  }

  function cambiarVariante(productoId) {
    const variante = variantes.find(option => option.id === productoId)
    if (!variante) return
    onEditar({
      productoId: variante.id,
      nombre: variante.nombre,
      precio: precioDe ? precioDe(variante) : Number(variante.precioVenta) || 0,
      serials: [],
      couponCode: null,
    })
  }

  // Motivos por los que la línea pide confirmación antes de eliminarse (#243):
  // perder un descuento/cupón o el IMEI ya elegido no puede ser un clic solo.
  const motivosQuitar = [
    descuentoLinea > 0 || item.couponCode ? 'un descuento' : null,
    tieneImei ? 'un IMEI elegido' : null,
  ].filter(Boolean)

  function pedirQuitar() {
    if (motivosQuitar.length) setConfirmarQuitar(true)
    else onQuitar()
  }

  // Paso de cantidad en la misma línea: usa el mismo cambio que el campo
  // «Cantidad» del detalle (nunca baja de 1; quitar es el tacho).
  const cambiarCantidad = delta => onEditar({ quantity: Math.max(1, cantidad + delta) })

  return (
    <div
      data-estado={estadoFila}
      className={cn('pos-linea mobos-aparece border-l-2 px-3 py-2', ACENTO[estadoFila])}
    >
      <div className="pos-linea-fila flex flex-wrap items-center gap-2.5">
        {imagen ? (
          <FotoProducto src={imagen} size={48} className="pos-linea-foto" />
        ) : (
          <span className="pos-linea-foto grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-fono/10 text-fono-light">
            <IconoCategoria categoria={producto?.category || producto?.categoria || producto?.name || producto?.nombre || ''} className="h-5 w-5" />
          </span>
        )}

        <div className="pos-linea-nombre min-w-0 flex-1 basis-40">
          {/* Nombre completo en 2 líneas antes de cortar; los avisos van debajo. */}
          <b className="line-clamp-2 break-words text-sm leading-snug" title={item.nombre}>{item.nombre}</b>
          {cantidad > 1 && (
            <span className="pos-linea-unitario block font-mono text-[11px] tabular-nums text-mute">{cantidad} × {gs(precio)}</span>
          )}
          {/* IMEI en línea con el nombre (se toca para elegir/cambiar), cupón y
              descuento de la línea: una sola fila compacta que envuelve. */}
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 whitespace-nowrap empty:hidden">
            {item.sobrePedido && <Badge color="orange">Sobre pedido</Badge>}
            {item.enTransito && <Badge color="blue">En tránsito</Badge>}
            {agotado && <Badge color="red">Agotado</Badge>}
            {item.soldWithoutInsurance && <Badge color="slate">Sin seguro</Badge>}
            {(item.requiereSerie || tieneImei) && (
            <button
              type="button"
              aria-label={tieneImei ? `Cambiar IMEI de ${item.nombre}` : `Elegir IMEI de ${item.nombre} (pendiente)`}
              title={ESTADO_IMEI.title}
              disabled={guardando}
              onClick={onImei}
              className={cn(
                'inline-flex min-h-11 min-w-11 items-center gap-1.5 truncate rounded-lg border px-1.5 text-left font-mono text-[11px] font-semibold transition hover:brightness-105 disabled:opacity-60 md:min-h-0 md:min-w-0',
                TONOS.chip[ESTADO_IMEI.tono],
              )}
            >
              <Icon name={ESTADO_IMEI.icono} className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {tieneImei
                  ? `IMEI ${abierta ? item.serials.join(' · ') : serialEnmascarado(item.serials[0])}`
                  : 'Falta elegir IMEI'}
              </span>
            </button>
            )}
            {/* Apartado del IMEI en el carrito (contador, vencimiento, sin conexión). */}
            {tieneImei && <ChipApartado serial={item.serials[0]} />}
            {/* Sin serial no se retiene cantidad: solo un aviso cuando queda poco. */}
            {!tieneImei && !item.requiereSerie && !item.sobrePedido && !agotado && avisoQuedan(stock) && <span data-testid="aviso-quedan"><Badge color="orange">{avisoQuedan(stock)}</Badge></span>}
            {item.couponCode && (
              <span data-testid="linea-cupon" className={cn('inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[11px] font-semibold', TONOS.chip.ok)} title={`Cupón ${item.couponCode}`}>
                <Icon name="tag" className="h-3 w-3" aria-hidden="true" />
                {item.couponCode}
              </span>
            )}
            {descuentoLinea > 0 && (
              <span data-testid="linea-descuento" className={cn('inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[11px] font-semibold', TONOS.chip.warn)} title="Descuento de la línea">
                <Icon name="tag" className="h-3 w-3" aria-hidden="true" />
                − {gs(descuentoLinea)}
              </span>
            )}
          </div>
        </div>

        <div className="pos-linea-acciones ml-auto flex shrink-0 items-center gap-1">
          <div role="group" aria-label={`Unidades de ${item.nombre}`} className="pos-linea-paso inline-flex items-center">
            <button
              type="button"
              data-testid="linea-restar"
              className="toque-44 grid h-11 w-11 place-items-center rounded-md text-mute transition hover:bg-ink-700 hover:text-fore disabled:opacity-40 md:h-7 md:w-7"
              aria-label={`Restar uno a ${item.nombre}`}
              title="Restar uno"
              disabled={guardando || cantidad <= 1}
              onClick={() => cambiarCantidad(-1)}
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span data-testid="linea-cantidad" className="min-w-6 text-center text-sm font-semibold tabular-nums">{cantidad}</span>
            <button
              type="button"
              data-testid="linea-sumar"
              className="toque-44 grid h-11 w-11 place-items-center rounded-md text-mute transition hover:bg-ink-700 hover:text-fore disabled:opacity-40 md:h-7 md:w-7"
              aria-label={`Sumar uno a ${item.nombre}`}
              title="Sumar uno"
              disabled={guardando}
              onClick={() => cambiarCantidad(1)}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="pos-linea-total text-right">
            <span className="pos-money-value v2-numero block whitespace-nowrap text-sm font-extrabold tabular-nums text-fono-light">{gs(total)}</span>
          </div>
          <button
            type="button"
            className="toque-44 grid h-11 w-11 place-items-center rounded-lg text-mute transition hover:bg-ink-700 hover:text-fore md:h-8 md:w-8"
            aria-expanded={abierta}
            aria-label={abierta ? `Ver menos detalle de ${item.nombre}` : `Ver detalle de ${item.nombre}`}
            title={abierta ? 'Ver menos' : 'Ver detalle'}
            onClick={() => setAbierta(value => !value)}
          >
            <Icon name="back" className={cn('h-4 w-4 transition', abierta ? 'rotate-90' : '-rotate-90')} />
          </button>
          <button
            type="button"
            className="pos-linea-quitar toque-44 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-mute transition hover:bg-bad/10 hover:text-bad disabled:opacity-50 md:h-8 md:w-auto md:px-2"
            title="Eliminar línea"
            aria-label={`Eliminar ${item.nombre}`}
            disabled={guardando}
            onClick={pedirQuitar}
          >
            <Icon name="trash" className="h-3.5 w-3.5 md:hidden" />
            <span className="hidden text-xs font-semibold md:inline">Quitar</span>
          </button>
        </div>
      </div>

      {abierta && (
        <div className="mobos-aparece mt-2.5 border-t border-ink-600/70 pt-2.5">
          {/* Origen del precio y cupón: el detalle que explica el total. */}
          {(item.couponCode || ['LIST', 'TIER', 'WHOLESALE', 'USD'].includes(item.precioOrigen)) && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {item.precioOrigen === 'LIST' && <Badge color="blue">{item.precioLista ? `Lista ${item.precioLista}` : 'Precio de lista'}</Badge>}
              {item.precioOrigen === 'TIER' && <Badge color="green">{item.precioMinQty}+ unidades</Badge>}
              {item.precioOrigen === 'WHOLESALE' && <Badge color="orange">Mayorista</Badge>}
              {item.precioOrigen === 'USD' && <Badge color="slate">{`Precio en ${montoUsd(item.precioUsd)}`}</Badge>}
            </div>
          )}

          <div className="flex flex-wrap items-end gap-2">
            <label className="block">
              <span className={cn('mb-1 block', ROTULO_DATO)}>Cantidad</span>
              <Input
                aria-label={`Cantidad de ${item.nombre}`}
                className="h-9 w-16 text-center tabular-nums"
                inputMode="numeric"
                maxLength={4}
                disabled={guardando}
                value={String(cantidad)}
                onChange={event => onEditar({ quantity: Number(event.target.value.replace(/\D/g, '') || 1) })}
              />
            </label>
            <label className="block">
              <span className={cn('mb-1 block', ROTULO_DATO)}>Precio de venta</span>
              <MoneyInput
                aria-label={`Precio de venta de ${item.nombre}`}
                max={LIMITE_MONTO_VENTAS}
                className="h-9 w-40"
                disabled={guardando}
                value={Number(item.precio) || 0}
                onValueChange={value => onEditar({ precio: value === '' ? 0 : Number(value) })}
              />
            </label>
            {variantes.length > 1 && (
              <label className="block">
                <span className={cn('mb-1 block', ROTULO_DATO)}>Color</span>
                <Select
                  aria-label={`Color de ${item.nombre}`}
                  className="h-9 w-36"
                  value={item.productoId}
                  disabled={guardando}
                  onChange={event => cambiarVariante(event.target.value)}
                >
                  {variantes.map(variante => (
                    <option key={variante.id} value={variante.id}>{variante.color || variante.nombre}</option>
                  ))}
                </Select>
              </label>
            )}
          </div>

          <p className="mt-2 text-[11px] text-mute">
            {lista > 0 ? <>Precio de lista {gs(lista)}</> : 'Sin precio de lista: definí el precio de venta'}
            {ahorroLista > 0 && <span className="ml-2 font-semibold text-warn">descuento − {gs(ahorroLista)}</span>}
          </p>
          {(modelo || capacidad || Number.isFinite(stock)) && (
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-mute">
              {(modelo || capacidad) && <span>{[modelo, capacidad].filter(Boolean).join(' · ')}</span>}
              {Number.isFinite(stock) && (agotado
                ? <span className="font-semibold text-bad">Agotado</span>
                : <span>{stock} en stock</span>)}
            </p>
          )}

          {item.sobrePedido && (
            <label className="mt-2 flex items-start gap-2 rounded-lg border border-info/25 bg-info/[.05] p-2 text-[11px] text-mute">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-info"
                checked={Boolean(item.enTransito)}
                disabled={guardando}
                onChange={event => onEditar({ enTransito: event.target.checked })}
              />
              <span>
                <b className="text-fore">Llega en tránsito</b>: la reserva queda ligada al lote que
                ingresa. Inventario la confirma al recibirlo.
              </span>
            </label>
          )}

          {puedeDescontar && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-mute">
              <span>Descuento línea:</span>
              <PercentField
                aria-label={`Descuento % de ${item.nombre}`}
                value={item.descuentoPct || ''}
                onChange={value => onEditar({ descuentoPct: value, descuento: '' })}
                placeholder="%"
                className="h-8 w-16 px-2 py-1 text-xs"
              />
              <MoneyInput
                aria-label={`Descuento fijo de ${item.nombre}`}
                max={LIMITE_MONTO_VENTAS}
                value={item.descuento || ''}
                onValueChange={value => onEditar({ descuento: value === '' ? '' : String(value), descuentoPct: '' })}
                placeholder="Gs 0"
                className="h-8 w-32"
              />
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-mute">
            <button
              type="button"
              className="inline-flex min-h-11 items-center font-semibold text-fono-light hover:underline md:min-h-0"
              onClick={() => setCuponAbierto(open => !open)}
            >
              {item.couponCode ? 'Cambiar cupón' : 'Aplicar cupón'}
            </button>
            {item.couponCode && (
              <button
                type="button"
                className="inline-flex min-h-11 items-center text-mute hover:text-bad md:min-h-0"
                onClick={() => onEditar({ couponCode: null, precio: lista || precio })}
              >
                Quitar cupón
              </button>
            )}
            {cuponAbierto && (
              <span className="flex flex-wrap items-center gap-2">
                <Input
                  aria-label={`Código de cupón de ${item.nombre}`}
                  className="h-8 w-40"
                  maxLength={40}
                  value={cupon}
                  onChange={event => setCupon(event.target.value)}
                  placeholder="Código del cupón"
                />
                <button
                  type="button"
                  className="rounded-lg border border-fono/40 px-3 py-1.5 text-xs font-semibold text-fono-light transition hover:bg-fono/10 disabled:opacity-50 min-h-11 md:min-h-0"
                  disabled={cuponBusy || !cupon.trim()}
                  onClick={aplicarCupon}
                >
                  {cuponBusy ? 'Validando…' : 'Aplicar'}
                </button>
              </span>
            )}
            {cuponError && <span role="alert" className="text-bad">{cuponError}</span>}
          </div>

          {tieneImei && (
            <div className="mt-2">
              <button
                type="button"
                className="inline-flex min-h-11 items-center text-[11px] text-mute hover:text-bad md:min-h-0"
                onClick={() => onEditar({ serials: [], reservado: false })}
              >
                Quitar IMEI
              </button>
            </div>
          )}
        </div>
      )}

      {createPortal(<ConfirmDialog
        open={confirmarQuitar}
        onCancel={() => setConfirmarQuitar(false)}
        onConfirm={() => {
          setConfirmarQuitar(false)
          onQuitar()
        }}
        title="¿Eliminar la línea?"
        description={`${item.nombre} tiene ${motivosQuitar.join(' y ')}: si la quitás, se pierde ese dato.`}
        confirmLabel="Eliminar línea"
        variant="danger"
      /> , document.body)}
    </div>
  )
}
