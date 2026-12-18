import { useCallback, useEffect, useState } from 'react'
import { Camera, MapPin, Plus, Trash2 } from 'lucide-react'
import { api, apiFetch } from '@/lib/api/client'
import { isDemoRuntime } from '@/lib/demoMode'
import { Aviso, Badge, Button, EmptyState, Input, Select, Skeleton, useToast } from '@/components/ui'

// Tablero de asistencia del dueño/encargado: el día con fotos, el resumen del
// mes y los horarios (por sucursal o persona, con geocerca).

const ESTADO = {
  ON_TIME: { label: 'A tiempo', color: 'green' },
  LATE: { label: 'Con retraso', color: 'red' },
  EARLY: { label: 'Salida anticipada', color: 'orange' },
}
const DIAS = [['Lu', 1], ['Ma', 2], ['Mi', 3], ['Ju', 4], ['Vi', 5], ['Sá', 6], ['Do', 0]]
const HORA = iso => (iso ? new Date(iso).toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit', hour12: false }) : '')
const hoyKey = () => new Date().toISOString().slice(0, 10)
const mesKey = () => hoyKey().slice(0, 7)

function geolocalizar(timeoutMs = 8000) {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 10_000 },
    )
  })
}

function Marca({ mark, recordId, markKind, onFoto }) {
  if (!mark) return <span className="text-xs text-mute">—</span>
  const est = ESTADO[mark.status]
  return (
    <span className="inline-flex items-center gap-2">
      {mark.hasPhoto && (
        <button type="button" onClick={() => onFoto(recordId, markKind)} className="grid h-9 w-9 place-items-center rounded-lg border border-ink-600 text-mute hover:text-fore" title="Ver foto">
          <Camera className="h-4 w-4" />
        </button>
      )}
      <span>
        <b className="tabular-nums text-fore">{HORA(mark.at)}</b>
        {est && mark.status !== 'ON_TIME' && <Badge className="ml-1" color={est.color}>{est.label}{mark.minutes ? ` ${mark.minutes}′` : ''}</Badge>}
        {mark.withinFence === false && <Badge className="ml-1" color="orange"><MapPin className="mr-1 inline h-3 w-3" />Fuera</Badge>}
      </span>
    </span>
  )
}

export default function AsistenciaEquipo() {
  const toast = useToast()
  const [tab, setTab] = useState('hoy')
  const [foto, setFoto] = useState(null)

  const verFoto = useCallback(async (recordId, mark) => {
    if (isDemoRuntime) { toast.success('Vista previa', 'Las fotos no están disponibles en la demo.'); return }
    try {
      const res = await apiFetch(`/api/attendance/photo/${recordId}?mark=${mark}`)
      if (!res.ok) throw new Error('No se pudo abrir la foto')
      const url = URL.createObjectURL(await res.blob())
      setFoto(url)
    } catch (e) { toast.error('No se pudo abrir la foto', e?.message) }
  }, [toast])

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <h2 className="text-lg font-bold text-fore">Asistencia del equipo</h2>
      <div className="flex gap-1 rounded-xl border border-ink-600 bg-ink p-1 text-sm">
        {[['hoy', 'Hoy'], ['resumen', 'Resumen del mes'], ['horarios', 'Horarios']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`flex-1 rounded-lg px-3 py-1.5 font-semibold transition ${tab === id ? 'bg-ink-700 text-fore' : 'text-mute hover:text-fore'}`}>{label}</button>
        ))}
      </div>

      {tab === 'hoy' && <Dia onFoto={verFoto} />}
      {tab === 'resumen' && <Resumen />}
      {tab === 'horarios' && <Horarios />}

      {foto && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={() => { URL.revokeObjectURL(foto); setFoto(null) }}>
          <img src={foto} alt="Foto de la marca" className="max-h-[80vh] rounded-2xl" />
        </div>
      )}
    </div>
  )
}

function Dia({ onFoto }) {
  const toast = useToast()
  const [date, setDate] = useState(hoyKey())
  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(d => {
    if (isDemoRuntime) { setData({ records: [], users: [{ id: 'u1', name: 'Vendedor de ejemplo' }] }); setCargando(false); return }
    setCargando(true)
    api.get(`/api/attendance?date=${d}`).then(setData).catch(e => toast.error('No se pudo cargar el día', e?.message)).finally(() => setCargando(false))
  }, [toast])

  useEffect(() => { cargar(date) }, [date, cargar])

  async function justificar(recordId, markKind) {
    const motivo = window.prompt('Motivo de la justificación (queda guardado):')
    if (!motivo) return
    try {
      const res = await api.post(`/api/attendance/${recordId}/adjust`, { reason: motivo, justifyIn: markKind === 'in', justifyOut: markKind === 'out' })
      setData(prev => ({ ...prev, records: prev.records.map(r => (r.id === recordId ? res.record : r)) }))
      toast.success('Marca justificada')
    } catch (e) { toast.error('No se pudo justificar', e?.message) }
  }

  if (cargando) return <Skeleton className="h-48 w-full rounded-2xl" />
  const porUsuario = new Map((data?.records || []).map(r => [r.userId, r]))
  const filas = (data?.users || []).map(u => ({ user: u, record: porUsuario.get(u.id) || null }))

  return (
    <div className="space-y-3">
      <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-auto" />
      {!filas.length ? <EmptyState title="Sin equipo cargado" /> : (
        <div className="divide-y divide-ink-600 rounded-2xl border border-ink-600 bg-ink">
          {filas.map(({ user, record }) => (
            <div key={user.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <b className="min-w-32 flex-1 text-fore">{user.name}</b>
              <div className="flex min-w-40 items-center gap-2">
                <span className="text-xs text-mute">Entrada</span>
                {record?.checkIn ? <Marca mark={record.checkIn} recordId={record.id} markKind="in" onFoto={onFoto} /> : <Badge color="red">Sin marcar</Badge>}
              </div>
              <div className="flex min-w-40 items-center gap-2">
                <span className="text-xs text-mute">Salida</span>
                {record?.checkOut ? <Marca mark={record.checkOut} recordId={record.id} markKind="out" onFoto={onFoto} /> : <span className="text-xs text-mute">{record?.checkIn ? 'Trabajando…' : '—'}</span>}
              </div>
              {record && (record.checkIn?.status === 'LATE' || record.checkOut?.status === 'EARLY') && (
                <Button variant="ghost" className="text-xs" onClick={() => justificar(record.id, record.checkIn?.status === 'LATE' ? 'in' : 'out')}>Justificar</Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Resumen() {
  const toast = useToast()
  const [month, setMonth] = useState(mesKey())
  const [rows, setRows] = useState(null)

  useEffect(() => {
    if (isDemoRuntime) { setRows([{ userId: 'u1', name: 'Vendedor de ejemplo', dias: 24, retrasos: 2, minutosRetraso: 28, salidasAnticipadas: 1, sinSalida: 0 }]); return }
    setRows(null)
    api.get(`/api/attendance/summary?month=${month}`).then(d => setRows(d.rows)).catch(e => toast.error('No se pudo cargar el resumen', e?.message))
  }, [month, toast])

  return (
    <div className="space-y-3">
      <Input type="month" value={month} onChange={e => setMonth(e.target.value)} className="w-auto" />
      {!rows ? <Skeleton className="h-48 w-full rounded-2xl" /> : !rows.length ? <EmptyState title="Sin marcas este mes" /> : (
        <div className="overflow-x-auto rounded-2xl border border-ink-600">
          <table className="w-full text-sm">
            <thead className="bg-ink text-xs text-mute">
              <tr>
                <th className="px-3 py-2 text-left">Funcionario</th>
                <th className="px-3 py-2 text-right">Días</th>
                <th className="px-3 py-2 text-right">Retrasos</th>
                <th className="px-3 py-2 text-right">Min. de retraso</th>
                <th className="px-3 py-2 text-right">Salidas antic.</th>
                <th className="px-3 py-2 text-right">Sin marcar salida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-600">
              {rows.map(r => (
                <tr key={r.userId}>
                  <td className="px-3 py-2 font-semibold text-fore">{r.name}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.dias}</td>
                  <td className={`px-3 py-2 text-right tabular-nums ${r.retrasos ? 'font-bold text-bad' : ''}`}>{r.retrasos}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.minutosRetraso}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.salidasAnticipadas}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.sinSalida}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const nuevoHorario = () => ({ branchId: null, userId: null, weekdays: [1, 2, 3, 4, 5, 6], startTime: '07:40', endTime: '16:00', toleranceMin: 15, requirePhoto: true, requireLocation: true, latitude: null, longitude: null, geofenceRadiusM: 150 })

function Horarios() {
  const toast = useToast()
  const [lista, setLista] = useState(null)
  const [branches, setBranches] = useState([])
  const [users, setUsers] = useState([])
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (isDemoRuntime) { setLista([nuevoHorario()]); return }
    Promise.all([
      api.get('/api/attendance/schedules').catch(() => []),
      api.get('/api/branches').catch(() => []),
      api.get('/api/users').catch(() => []),
    ]).then(([sch, br, us]) => {
      setLista(Array.isArray(sch) ? sch.map(s => ({ ...s })) : [])
      setBranches(Array.isArray(br) ? br : (br?.branches || []))
      setUsers(Array.isArray(us) ? us : (us?.users || []))
    })
  }, [])

  const set = (i, patch) => setLista(l => l.map((s, idx) => (idx === i ? { ...s, ...patch } : s)))
  const toggleDia = (i, d) => setLista(l => l.map((s, idx) => {
    if (idx !== i) return s
    const has = s.weekdays.includes(d)
    return { ...s, weekdays: has ? s.weekdays.filter(x => x !== d) : [...s.weekdays, d] }
  }))

  async function usarMiUbicacion(i) {
    const p = await geolocalizar()
    if (!p) { toast.error('No se pudo obtener la ubicación', 'Activá el permiso de ubicación.'); return }
    set(i, { latitude: Number(p.lat.toFixed(6)), longitude: Number(p.lng.toFixed(6)) })
    toast.success('Ubicación del local cargada')
  }

  async function guardar() {
    if (isDemoRuntime) { toast.success('Vista previa', 'En la demo los horarios no se guardan.'); return }
    setGuardando(true)
    try {
      const d = await api.put('/api/attendance/schedules', { schedules: lista })
      setLista(Array.isArray(d) ? d.map(s => ({ ...s })) : [])
      toast.success('Horarios guardados')
    } catch (e) { toast.error('No se pudo guardar', e?.message) } finally { setGuardando(false) }
  }

  if (!lista) return <Skeleton className="h-48 w-full rounded-2xl" />

  return (
    <div className="space-y-3">
      <p className="text-sm text-mute">El horario más específico manda: por persona, luego por sucursal, luego el de la tienda. La foto y la ubicación se piden según cada horario.</p>
      {lista.map((s, i) => (
        <div key={i} className="space-y-3 rounded-2xl border border-ink-600 bg-ink p-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs text-mute">Sucursal
              <Select className="mt-1 w-44" value={s.branchId || ''} onChange={e => set(i, { branchId: e.target.value || null })}>
                <option value="">Todas</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </label>
            <label className="text-xs text-mute">Persona
              <Select className="mt-1 w-44" value={s.userId || ''} onChange={e => set(i, { userId: e.target.value || null })}>
                <option value="">Todo el equipo</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </Select>
            </label>
            <label className="text-xs text-mute">Entrada
              <Input type="time" className="mt-1 w-28" value={s.startTime} onChange={e => set(i, { startTime: e.target.value })} />
            </label>
            <label className="text-xs text-mute">Salida
              <Input type="time" className="mt-1 w-28" value={s.endTime} onChange={e => set(i, { endTime: e.target.value })} />
            </label>
            <label className="text-xs text-mute">Tolerancia (min)
              <Input type="number" className="mt-1 w-24" value={s.toleranceMin} onChange={e => set(i, { toleranceMin: Number(e.target.value) || 0 })} />
            </label>
            <Button variant="ghost" className="text-bad" onClick={() => setLista(l => l.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /></Button>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-xs text-mute">Días:</span>
            {DIAS.map(([label, d]) => (
              <button key={d} type="button" onClick={() => toggleDia(i, d)} className={`h-8 w-9 rounded-lg border text-xs font-semibold ${s.weekdays.includes(d) ? 'border-fono bg-fono/10 text-fono-light' : 'border-ink-600 text-mute'}`}>{label}</button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.requirePhoto} onChange={e => set(i, { requirePhoto: e.target.checked })} />Foto obligatoria</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={s.requireLocation} onChange={e => set(i, { requireLocation: e.target.checked })} />Solo en el local</label>
          </div>

          {s.requireLocation && (
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-ink-600/70 p-3">
              <label className="text-xs text-mute">Latitud<Input className="mt-1 w-36" value={s.latitude ?? ''} onChange={e => set(i, { latitude: e.target.value === '' ? null : Number(e.target.value) })} /></label>
              <label className="text-xs text-mute">Longitud<Input className="mt-1 w-36" value={s.longitude ?? ''} onChange={e => set(i, { longitude: e.target.value === '' ? null : Number(e.target.value) })} /></label>
              <label className="text-xs text-mute">Radio (m)<Input type="number" className="mt-1 w-24" value={s.geofenceRadiusM ?? 150} onChange={e => set(i, { geofenceRadiusM: Number(e.target.value) || 150 })} /></label>
              <Button variant="outline" onClick={() => usarMiUbicacion(i)}><MapPin className="mr-1 h-4 w-4" />Usar mi ubicación</Button>
            </div>
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setLista(l => [...l, nuevoHorario()])}><Plus className="mr-1 h-4 w-4" />Agregar horario</Button>
        <Button onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar horarios'}</Button>
      </div>
      {isDemoRuntime && <Aviso tono="info">Vista previa: en la demo los horarios no se guardan.</Aviso>}
    </div>
  )
}
