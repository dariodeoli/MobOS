import { Children, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

// Dropdown propio de MobOS (reemplaza al `<select>` nativo del SO en toda la
// app desde el barrel `@/components/ui`). Mantiene la API del nativo —`value`,
// `onChange` con `event.target.value`, hijos `<option>`— para ser un drop-in sin
// tocar los 239 consumidores. La lista se abre en un portal para que no la corten
// los popups ni los contenedores con overflow. Teclado completo y roles ARIA.
//
// Decisión de diseño «premium»: campo con la misma caja que Input (alto h-11,
// rounded-xl, borde ink), chevron que gira, y panel con sombra, check en la
// opción elegida y realce suave al navegar.

function opcionesDeHijos(children) {
  const salida = []
  const recorrer = (nodos) => {
    Children.forEach(nodos, (hijo) => {
      if (!isValidElement(hijo)) return
      if (hijo.type === 'option') {
        const label = typeof hijo.props.children === 'string'
          ? hijo.props.children
          : Children.toArray(hijo.props.children).join('')
        salida.push({ value: hijo.props.value ?? label, label, disabled: Boolean(hijo.props.disabled) })
      } else if (hijo.props?.children) {
        // `optgroup` u otros envoltorios: aplanamos las opciones de adentro.
        recorrer(hijo.props.children)
      }
    })
  }
  recorrer(children)
  return salida
}

export function Select({
  value,
  onChange,
  children,
  id,
  name,
  className,
  disabled = false,
  required = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'data-testid': testId,
  autoFocus,
  ...rest
}) {
  const opciones = useMemo(() => opcionesDeHijos(children), [children])
  const seleccion = opciones.find((o) => String(o.value) === String(value ?? ''))
  const esPlaceholder = !seleccion || seleccion.value === '' || seleccion.value == null
  const [abierto, setAbierto] = useState(false)
  const [resaltado, setResaltado] = useState(-1)
  const botonRef = useRef(null)
  const listaRef = useRef(null)
  const typeahead = useRef({ txt: '', t: 0 })
  const listboxId = useId()
  const [rect, setRect] = useState(null)
  const [arriba, setArriba] = useState(false)

  const medir = useCallback(() => {
    const el = botonRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const espacioAbajo = window.innerHeight - r.bottom
    const alto = Math.min(288, opciones.length * 40 + 8)
    setArriba(espacioAbajo < alto + 12 && r.top > espacioAbajo)
    setRect({ left: r.left, top: r.bottom, bottom: r.top, width: r.width })
  }, [opciones.length])

  useLayoutEffect(() => { if (abierto) medir() }, [abierto, medir])

  useEffect(() => {
    if (!abierto) return undefined
    const onScroll = () => medir()
    const onDoc = (e) => {
      if (botonRef.current?.contains(e.target) || listaRef.current?.contains(e.target)) return
      setAbierto(false)
    }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    document.addEventListener('mousedown', onDoc, true)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('mousedown', onDoc, true)
    }
  }, [abierto, medir])

  useEffect(() => {
    if (abierto && listaRef.current) {
      const idx = resaltado >= 0 ? resaltado : opciones.findIndex((o) => String(o.value) === String(value ?? ''))
      listaRef.current.querySelector(`[data-idx="${idx}"]`)?.scrollIntoView({ block: 'nearest' })
    }
  }, [abierto, resaltado, opciones, value])

  const emitir = (val) => {
    onChange?.({ target: { value: val, name }, currentTarget: { value: val, name } })
  }

  const elegir = (idx) => {
    const op = opciones[idx]
    if (!op || op.disabled) return
    emitir(op.value)
    setAbierto(false)
    botonRef.current?.focus()
  }

  const abrir = () => {
    if (disabled) return
    const actual = opciones.findIndex((o) => String(o.value) === String(value ?? ''))
    setResaltado(actual)
    setAbierto(true)
  }

  const mover = (paso) => {
    setResaltado((prev) => {
      let i = prev
      for (let n = 0; n < opciones.length; n += 1) {
        i = (i + paso + opciones.length) % opciones.length
        if (!opciones[i]?.disabled) return i
      }
      return prev
    })
  }

  const onKeyDown = (e) => {
    if (disabled) return
    if (!abierto) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); abrir() }
      return
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); mover(1); break
      case 'ArrowUp': e.preventDefault(); mover(-1); break
      case 'Home': e.preventDefault(); setResaltado(opciones.findIndex((o) => !o.disabled)); break
      case 'End': e.preventDefault(); { const r = [...opciones].reverse().findIndex((o) => !o.disabled); setResaltado(r < 0 ? -1 : opciones.length - 1 - r) } break
      case 'Enter': case ' ': e.preventDefault(); elegir(resaltado); break
      case 'Escape': e.preventDefault(); setAbierto(false); botonRef.current?.focus(); break
      case 'Tab': setAbierto(false); break
      default:
        if (e.key.length === 1) {
          const ahora = Date.now()
          typeahead.current.txt = ahora - typeahead.current.t > 600 ? e.key : typeahead.current.txt + e.key
          typeahead.current.t = ahora
          const buscado = typeahead.current.txt.toLowerCase()
          const idx = opciones.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(buscado))
          if (idx >= 0) setResaltado(idx)
        }
    }
  }

  const panel = abierto && rect ? createPortal(
    <ul
      ref={listaRef}
      role="listbox"
      id={listboxId}
      aria-label={ariaLabel}
      className="mobos-select-panel fixed z-[70] overflow-y-auto overscroll-contain rounded-xl border border-ink-500 bg-paper py-1 shadow-2xl"
      style={{
        left: rect.left,
        width: rect.width,
        maxHeight: 288,
        ...(arriba ? { bottom: window.innerHeight - rect.bottom + 6 } : { top: rect.top + 6 }),
      }}
    >
      {opciones.map((op, idx) => {
        const elegido = String(op.value) === String(value ?? '')
        const activo = idx === resaltado
        return (
          <li
            key={`${op.value}-${idx}`}
            role="option"
            aria-selected={elegido}
            aria-disabled={op.disabled || undefined}
            data-idx={idx}
            onMouseEnter={() => !op.disabled && setResaltado(idx)}
            onMouseDown={(e) => { e.preventDefault(); elegir(idx) }}
            className={cn(
              'mx-1 flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
              op.disabled && 'cursor-not-allowed opacity-40',
              activo && !op.disabled ? 'bg-fono/12 text-fore' : 'text-fore',
              elegido && 'font-semibold',
            )}
          >
            <span className="min-w-0 flex-1 truncate">{op.label}</span>
            {elegido && (
              <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-fono-light" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10.5l4 4 8-9" /></svg>
            )}
          </li>
        )
      })}
    </ul>,
    document.body,
  ) : null

  return (
    <span className="relative block w-full">
      <button
        ref={botonRef}
        type="button"
        id={id}
        disabled={disabled}
        autoFocus={autoFocus}
        data-testid={testId}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={abierto ? listboxId : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-required={required || undefined}
        onClick={() => (abierto ? setAbierto(false) : abrir())}
        onKeyDown={onKeyDown}
        className={cn(
          'mobos-select flex h-11 w-full items-center gap-2 rounded-xl border border-ink-600 bg-ink-800 px-3 text-left text-sm text-fore transition-colors',
          'hover:border-ink-500 focus:border-fono focus:outline-none focus:ring-2 focus:ring-fono/30',
          abierto && 'border-fono ring-2 ring-fono/30',
          disabled && 'cursor-not-allowed opacity-50',
          className,
        )}
        {...rest}
      >
        <span className={cn('min-w-0 flex-1 truncate', esPlaceholder && 'text-mute')}>
          {seleccion ? seleccion.label : (opciones[0]?.label ?? '')}
        </span>
        <svg viewBox="0 0 20 20" aria-hidden="true" className={cn('h-4 w-4 shrink-0 text-mute transition-transform duration-200', abierto && 'rotate-180')} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8l4 4 4-4" /></svg>
      </button>
      {/* Espejo oculto para conservar la validación nativa del `<select>` que
          reemplazamos: con `required` y valor vacío, el submit del form se
          bloquea igual que antes (muchos forms confían solo en esto). No usa
          `readOnly` ni `display:none` porque ambos lo excluyen de la validación. */}
      {required && !disabled && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value == null ? '' : String(value)}
          onChange={() => {}}
          onFocus={() => botonRef.current?.focus()}
          className="pointer-events-none absolute bottom-1 left-3 h-px w-px opacity-0"
        />
      )}
      {panel}
    </span>
  )
}

export default Select
