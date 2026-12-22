import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Input as InputBase } from 'owncoding-ui'
import { fechaClaveParaguay } from '@/utils/calculos'
import { cn } from '@/lib/utils'

// Campo de fecha propio de MobOS (#28): reemplaza al selector de fecha nativo
// del SO en toda la app. Entra por el barrel `@/components/ui`: cualquier
// `<Input type="date">` lo usa sin tocar el consumidor.
//
// Contrato del nativo que se conserva: `value` y `event.target.value` en
// `AAAA-MM-DD` ('' si está vacío o incompleto), `min`/`max`, `required`,
// `disabled`, `id`/`name`/`aria-*`. En pantalla la fecha se escribe y se lee
// siempre `DD/MM/AAAA` (no depende del idioma del navegador) y el calendario se
// abre en un portal para que no lo corten los popups.

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIAS = [['L', 'Lunes'], ['M', 'Martes'], ['M', 'Miércoles'], ['J', 'Jueves'], ['V', 'Viernes'], ['S', 'Sábado'], ['D', 'Domingo']]
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/
const ANCHO_PANEL = 296
const ALTO_PANEL = 372

const dos = (n) => String(n).padStart(2, '0')
const clave = (anio, mes, dia) => `${String(anio).padStart(4, '0')}-${dos(mes)}-${dos(dia)}`
const diasDelMes = (anio, mes) => new Date(Date.UTC(anio, mes, 0)).getUTCDate()

function partes(iso) {
  const m = ISO.exec(iso || '')
  if (!m) return null
  const anio = Number(m[1]); const mes = Number(m[2]); const dia = Number(m[3])
  if (anio < 1900 || anio > 2200 || mes < 1 || mes > 12 || dia < 1 || dia > diasDelMes(anio, mes)) return null
  return { anio, mes, dia }
}

// `AAAA-MM-DD` → `DD/MM/AAAA` ('' si no es una fecha).
export function fechaATexto(iso) {
  const p = partes(iso)
  return p ? `${dos(p.dia)}/${dos(p.mes)}/${p.anio}` : ''
}

// Texto del campo → `AAAA-MM-DD`; '' si está incompleto o no existe ese día.
export function textoAFecha(texto) {
  const limpio = String(texto || '').trim()
  if (ISO.test(limpio)) return partes(limpio) ? limpio : ''
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(limpio)
  if (!m) return ''
  const iso = `${m[3]}-${m[2]}-${m[1]}`
  return partes(iso) ? iso : ''
}

// Máscara mientras se escribe: solo dígitos, barras puestas solas. Un valor
// `AAAA-MM-DD` entero (pegado o cargado por automatización) pasa tal cual.
export function mascaraFecha(crudo) {
  const texto = String(crudo || '').trim()
  if (ISO.test(texto)) return fechaATexto(texto) || texto
  const d = texto.replace(/\D/g, '').slice(0, 8)
  if (d.length <= 2) return d
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`
}

function sumarDias(iso, n) {
  const p = partes(iso)
  if (!p) return iso
  const f = new Date(Date.UTC(p.anio, p.mes - 1, p.dia + n))
  return clave(f.getUTCFullYear(), f.getUTCMonth() + 1, f.getUTCDate())
}

function sumarMeses(iso, n) {
  const p = partes(iso)
  if (!p) return iso
  const f = new Date(Date.UTC(p.anio, p.mes - 1 + n, 1))
  const anio = f.getUTCFullYear(); const mes = f.getUTCMonth() + 1
  return clave(anio, mes, Math.min(p.dia, diasDelMes(anio, mes)))
}

// Semanas (lunes a domingo) que cubren el mes, con los días vecinos de relleno.
function grillaDelMes(anio, mes) {
  const primero = new Date(Date.UTC(anio, mes - 1, 1))
  const corrimiento = (primero.getUTCDay() + 6) % 7
  const inicio = sumarDias(clave(anio, mes, 1), -corrimiento)
  const total = Math.ceil((corrimiento + diasDelMes(anio, mes)) / 7) * 7
  return Array.from({ length: total }, (_, i) => sumarDias(inicio, i))
}

const Flecha = ({ d }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

export const DateField = forwardRef(function DateField({
  value,
  onChange,
  onBlur,
  onKeyDown,
  min,
  max,
  name,
  disabled = false,
  readOnly = false,
  className,
  placeholder = 'DD/MM/AAAA',
  type: _tipo,
  ...rest
}, refExterno) {
  const iso = partes(value) ? value : ''
  const [texto, setTexto] = useState(() => fechaATexto(iso))
  const [abierto, setAbierto] = useState(false)
  const [foco, setFoco] = useState('')
  const [pos, setPos] = useState(null)
  const cajaRef = useRef(null)
  const inputRef = useRef(null)
  const panelRef = useRef(null)
  const tituloId = useId()

  const fijarRef = useCallback((nodo) => {
    inputRef.current = nodo
    if (typeof refExterno === 'function') refExterno(nodo)
    else if (refExterno) refExterno.current = nodo
  }, [refExterno])

  // El valor manda: si cambia desde afuera y no coincide con lo escrito, se
  // re-pinta. Un texto a medio escribir equivale a '' (igual que el nativo).
  useEffect(() => {
    setTexto((actual) => (textoAFecha(actual) === iso ? actual : fechaATexto(iso)))
  }, [iso])

  const fuera = useCallback((dia) => Boolean((min && dia < min) || (max && dia > max)), [min, max])

  // Validación nativa del form: fecha a medias o fuera de rango bloquea el submit.
  useEffect(() => {
    const nodo = inputRef.current
    if (!nodo?.setCustomValidity) return
    const escrita = textoAFecha(texto)
    let mensaje = ''
    if (texto && !escrita) mensaje = 'Ingresá una fecha válida (DD/MM/AAAA).'
    else if (escrita && min && escrita < min) mensaje = `La fecha no puede ser anterior al ${fechaATexto(min)}.`
    else if (escrita && max && escrita > max) mensaje = `La fecha no puede ser posterior al ${fechaATexto(max)}.`
    nodo.setCustomValidity(mensaje)
  }, [texto, min, max])

  const emitir = (nuevo) => {
    if (nuevo === iso) return
    onChange?.({ target: { value: nuevo, name }, currentTarget: { value: nuevo, name } })
  }

  const alEscribir = (evento) => {
    const siguiente = mascaraFecha(evento.target.value)
    setTexto(siguiente)
    const fecha = textoAFecha(siguiente)
    emitir(fecha)
    if (fecha) setFoco(fecha)
  }

  const medir = useCallback(() => {
    const r = inputRef.current?.getBoundingClientRect()
    if (!r) return
    const abajo = window.innerHeight - r.bottom
    const arriba = abajo < ALTO_PANEL + 12 && r.top > abajo
    const left = Math.max(8, Math.min(r.left, window.innerWidth - ANCHO_PANEL - 8))
    setPos(arriba ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 })
  }, [])

  const hoy = fechaClaveParaguay()
  const abrir = () => {
    if (disabled || readOnly) return
    let inicial = iso || hoy
    if (min && inicial < min) inicial = min
    if (max && inicial > max) inicial = max
    setFoco(inicial)
    setAbierto(true)
  }
  const cerrar = () => setAbierto(false)

  useLayoutEffect(() => { if (abierto) medir() }, [abierto, medir])
  useEffect(() => {
    if (!abierto) return undefined
    const alMover = () => medir()
    const alTocar = (e) => {
      if (cajaRef.current?.contains(e.target) || panelRef.current?.contains(e.target)) return
      setAbierto(false)
    }
    window.addEventListener('scroll', alMover, true)
    window.addEventListener('resize', alMover)
    document.addEventListener('mousedown', alTocar, true)
    return () => {
      window.removeEventListener('scroll', alMover, true)
      window.removeEventListener('resize', alMover)
      document.removeEventListener('mousedown', alTocar, true)
    }
  }, [abierto, medir])

  const elegir = (dia) => {
    if (!dia || fuera(dia)) return
    setTexto(fechaATexto(dia))
    emitir(dia)
    setAbierto(false)
    inputRef.current?.focus()
  }

  const mover = (siguiente) => {
    let dia = siguiente
    if (min && dia < min) dia = min
    if (max && dia > max) dia = max
    setFoco(dia)
  }

  const alTeclear = (evento) => {
    onKeyDown?.(evento)
    if (evento.defaultPrevented || disabled || readOnly) return
    if (!abierto) {
      if (evento.key === 'ArrowDown' || (evento.altKey && evento.key === 'ArrowUp')) { evento.preventDefault(); abrir() }
      return
    }
    const pasos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (evento.key in pasos) { evento.preventDefault(); mover(sumarDias(foco, pasos[evento.key])) }
    else if (evento.key === 'PageUp') { evento.preventDefault(); mover(sumarMeses(foco, -1)) }
    else if (evento.key === 'PageDown') { evento.preventDefault(); mover(sumarMeses(foco, 1)) }
    else if (evento.key === 'Enter') { evento.preventDefault(); elegir(foco) }
    else if (evento.key === 'Escape') { evento.preventDefault(); evento.stopPropagation(); cerrar() }
    else if (evento.key === 'Tab') cerrar()
  }

  const vista = partes(foco) || partes(hoy)
  const dias = abierto && vista ? grillaDelMes(vista.anio, vista.mes) : []
  const botonMes = 'grid h-9 w-9 place-items-center rounded-lg text-mute transition-colors hover:bg-ink-700 hover:text-fore'

  const panel = abierto && pos && vista ? createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={tituloId}
      data-testid="campo-fecha-calendario"
      onMouseDown={(e) => e.preventDefault()}
      className="mobos-fecha-panel fixed z-[70] rounded-2xl border border-ink-500 bg-paper p-3 shadow-2xl"
      style={{ width: ANCHO_PANEL, ...pos }}
    >
      <div className="flex items-center justify-between gap-1 pb-2">
        <button type="button" tabIndex={-1} aria-label="Mes anterior" className={botonMes} onClick={() => mover(sumarMeses(foco, -1))}><Flecha d="M12 5l-5 5 5 5" /></button>
        <div id={tituloId} aria-live="polite" className="text-sm font-semibold tracking-tight text-fore">{MESES[vista.mes - 1]} {vista.anio}</div>
        <button type="button" tabIndex={-1} aria-label="Mes siguiente" className={botonMes} onClick={() => mover(sumarMeses(foco, 1))}><Flecha d="M8 5l5 5-5 5" /></button>
      </div>
      <div className="grid grid-cols-7 pb-1">
        {DIAS.map(([corto, largo]) => (
          <abbr key={largo} title={largo} className="grid h-8 place-items-center text-[11px] font-medium text-mute no-underline">{corto}</abbr>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {dias.map((dia) => {
          const p = partes(dia)
          const delMes = p.mes === vista.mes
          const elegido = dia === iso
          const esHoy = dia === hoy
          const bloqueado = fuera(dia)
          return (
            <button
              key={dia}
              type="button"
              tabIndex={-1}
              disabled={bloqueado}
              aria-label={`${p.dia} de ${MESES[p.mes - 1].toLowerCase()} de ${p.anio}`}
              aria-pressed={elegido}
              data-fecha={dia}
              onMouseEnter={() => !bloqueado && setFoco(dia)}
              onClick={() => elegir(dia)}
              className={cn(
                'mx-auto grid h-9 w-9 place-items-center rounded-full text-sm tabular-nums transition-colors',
                !delMes && 'text-mute/60',
                delMes && !elegido && 'text-fore',
                esHoy && !elegido && 'font-semibold ring-1 ring-inset ring-fono/50',
                dia === foco && !elegido && !bloqueado && 'bg-fono/12',
                elegido && 'bg-fono font-semibold text-onbrand',
                bloqueado && 'cursor-not-allowed opacity-30',
              )}
            >
              {p.dia}
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-ink-600/70 pt-2">
        <button type="button" tabIndex={-1} className="h-9 rounded-lg px-2.5 text-sm font-medium text-mute transition-colors hover:bg-ink-700 hover:text-fore" onClick={() => { setTexto(''); emitir(''); cerrar(); inputRef.current?.focus() }}>Borrar</button>
        <button type="button" tabIndex={-1} disabled={fuera(hoy)} className="h-9 rounded-lg px-2.5 text-sm font-semibold text-fono-text transition-colors hover:bg-fono/12 disabled:cursor-not-allowed disabled:opacity-40" onClick={() => elegir(hoy)}>Hoy</button>
      </div>
    </div>,
    document.body,
  ) : null

  return (
    <span ref={cajaRef} className="contents">
      <InputBase
        {...rest}
        ref={fijarRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        name={name}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        maxLength={10}
        value={texto}
        onChange={alEscribir}
        onKeyDown={alTeclear}
        onBlur={(evento) => {
          // Fecha a medias al salir: vuelve a lo último válido (o vacío).
          if (texto && !textoAFecha(texto)) setTexto(fechaATexto(iso))
          onBlur?.(evento)
        }}
        data-campo-fecha=""
        aria-haspopup="dialog"
        aria-expanded={abierto}
        className={cn('tabular-nums', className)}
        fin={(
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled || readOnly}
            aria-label={abierto ? 'Cerrar el calendario' : 'Abrir el calendario'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { if (abierto) cerrar(); else { abrir(); inputRef.current?.focus() } }}
            className="pointer-events-auto grid h-8 w-8 place-items-center rounded-lg text-mute transition-colors hover:bg-ink-700 hover:text-fore disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4.5" width="14" height="12.5" rx="2.5" /><path d="M3 8.5h14M7 3v3M13 3v3" /></svg>
          </button>
        )}
      />
      {panel}
    </span>
  )
})

// `Input` del kit: el de la biblioteca, salvo las fechas, que usan DateField.
export const Input = forwardRef(function Input(props, ref) {
  return props.type === 'date' ? <DateField ref={ref} {...props} /> : <InputBase ref={ref} {...props} />
})

export default DateField
