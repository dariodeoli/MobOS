import { useEffect, useState } from 'react'
import { ETIQUETAS_MEDIO_PAGO } from '@/lib/constants'
import { api } from '@/lib/api'
import { listVentas } from '@/lib/storage'
import { construirDemoAuditoriaMedios } from '@/lib/demoAuditoria'
import { useSesion } from '@/lib/sesion'
import { formatGs } from '@/utils/moneda'
import { cn } from '@/lib/utils'
import { Aviso, BarraProgreso, Button, Card, EmptyState, Input } from '@/components/ui'

// Control interno de cierre: cuánto entró por cada medio de pago en la sucursal
// y el día elegidos, para contrastar contra el conteo físico al auditar.
export default function AuditoriaMedios() {
  const { esDemo, sucursal } = useSesion()
  const [fecha, setFecha] = useState(() => {
    try { return new Date().toLocaleDateString('sv') } catch { return '' }
  })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [checked, setChecked] = useState({})

  async function load(next = fecha) {
    setBusy(true); setError('')
    try {
      // En la demo el control se arma con los cobros ficticios del día (#194).
      if (esDemo) { setData(construirDemoAuditoriaMedios({ ventas: listVentas(), fecha: next })); return }
      const params = new URLSearchParams()
      if (sucursal?.id) params.set('branchId', sucursal.id)
      if (next) params.set('date', next)
      setData(await api.get(`/api/cash/audit?${params}`))
    } catch (cause) { setError(cause?.message || 'No se pudo cargar el control de medios.') } finally { setBusy(false) }
  }
  useEffect(() => { load(fecha) }, [esDemo, sucursal?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const methods = data?.methods || []
  const total = data?.totals || { amountPyg: 0, count: 0 }
  const verificados = methods.filter(row => checked[row.method]).length
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold">Entradas por medio de pago</h3>
          <p className="mt-1 text-sm text-mute">Contá el físico de cada medio y marcá cuando coincida con el sistema. PIX incluye montos pendientes de pasar a la cuenta de la empresa.</p>
          {esDemo && <p className="mt-1 text-xs text-fono-light">Demo: cobros ficticios del día; las marcas se guardan en este navegador.</p>}
        </div>
        <form className="flex items-end gap-2" onSubmit={event => { event.preventDefault(); load(fecha) }}>
          <label className="text-xs text-mute">Día<Input type="date" className="mt-1" value={fecha} onChange={event => setFecha(event.target.value)} /></label>
          <Button type="submit" variant="outline" disabled={busy}>{busy ? 'Cargando…' : 'Cargar'}</Button>
        </form>
      </div>
      {error && <Aviso tono="error" className="mt-3">{error}</Aviso>}
      <div className="mt-4">
        <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {methods.map(row => {
            const coincide = Boolean(checked[row.method])
            return (
              <article key={row.method} className={cn('flex flex-col gap-3 rounded-2xl border p-4 transition-colors', coincide ? 'border-ok/40 bg-ok/10' : 'border-ink-600/70 bg-ink-800')}>
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{ETIQUETAS_MEDIO_PAGO[row.method] || row.method}</p>
                  <p className="text-xs text-mute">{row.count} cobro{row.count === 1 ? '' : 's'} confirmado{row.count === 1 ? '' : 's'}{row.pendingAmountPyg > 0 ? ` · ${formatGs(row.pendingAmountPyg)} pendiente` : ''}{row.refundedAmountPyg > 0 ? ` · ${formatGs(row.refundedAmountPyg)} reembolsado` : ''}</p>
                </div>
                <strong className="text-xl font-bold leading-none tracking-tight tabular-nums v2-numero">{formatGs(row.amountPyg)}</strong>
                <label className={cn('mt-auto flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors', coincide ? 'border-ok/40 bg-ok/10 text-ok-text' : 'border-interactivo bg-ink text-fore hover:bg-ink-700')}>
                  <input type="checkbox" className="h-4 w-4 accent-ok" checked={coincide} onChange={event => setChecked(current => ({ ...current, [row.method]: event.target.checked }))} />
                  Coincide
                </label>
              </article>
            )
          })}
        </div>
        {!methods.length && !busy && <EmptyState compact icon="box" title="Sin cobros confirmados para este día" description="Elegí otro día o esperá cobros confirmados para controlar el cierre." />}
        {methods.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-fono/10 px-4 py-3">
            <div className="min-w-40 flex-1">
              <BarraProgreso valor={(verificados / methods.length) * 100} tono="ok" etiqueta="Medios verificados" className="h-1.5 bg-fono/15" />
            </div>
            <p className="text-sm">
              Total del día: <strong className="text-base tabular-nums">{formatGs(total.amountPyg)}</strong> · verificados {verificados}/{methods.length}
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}
