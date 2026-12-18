import { useEffect, useRef, useState } from 'react'
import { Camera, Clock, LogIn, LogOut, MapPin } from 'lucide-react'
import { api } from '@/lib/api/client'
import { isDemoRuntime } from '@/lib/demoMode'
import { Aviso, Badge, Button, Skeleton, useToast } from '@/components/ui'

// Mi jornada: reloj y botones para marcar entrada y salida con la cámara
// frontal. La hora la pone el servidor; acá solo se saca la foto y, si el local
// lo pide, se toma la ubicación. Pensada para el celular.

const ESTADO = {
  ON_TIME: { label: 'A tiempo', color: 'green' },
  LATE: { label: 'Con retraso', color: 'red' },
  EARLY: { label: 'Salida anticipada', color: 'orange' },
}

const HORA = iso => (iso ? new Date(iso).toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit', hour12: false }) : '')

function ubicacion(timeoutMs = 8000) {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 10_000 },
    )
  })
}

const DEMO = {
  date: new Date().toISOString().slice(0, 10),
  record: { checkIn: { at: new Date().toISOString(), status: 'ON_TIME' }, checkOut: null },
  horario: { startTime: '07:40', endTime: '16:00', toleranceMin: 15, requirePhoto: true, requireLocation: true, hasFence: true, geofenceRadiusM: 150 },
}

export default function MiJornada() {
  const toast = useToast()
  const [cargando, setCargando] = useState(true)
  const [record, setRecord] = useState(null)
  const [horario, setHorario] = useState(null)
  const [enviando, setEnviando] = useState(null)
  const [reloj, setReloj] = useState(() => new Date())
  const inputRef = useRef(null)
  const kindRef = useRef('checkIn')

  useEffect(() => {
    const t = setInterval(() => setReloj(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    let vivo = true
    if (isDemoRuntime) { setRecord(DEMO.record); setHorario(DEMO.horario); setCargando(false); return }
    api.get('/api/attendance/mine')
      .then(d => { if (!vivo) return; setRecord(d.record); setHorario(d.horario) })
      .catch(e => { if (vivo) toast.error('No se pudo cargar tu jornada', e?.message) })
      .finally(() => { if (vivo) setCargando(false) })
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function marcar(kind, file) {
    if (isDemoRuntime) {
      setRecord(prev => ({ ...prev, [kind]: { at: new Date().toISOString(), status: kind === 'checkIn' ? 'ON_TIME' : 'ON_TIME' } }))
      toast.success('Vista previa', 'En la demo la marca no se guarda.')
      return
    }
    setEnviando(kind)
    try {
      const point = horario?.requireLocation ? await ubicacion() : null
      if (horario?.requireLocation && horario?.hasFence && !point) {
        toast.error('Activá la ubicación', 'El local pide marcar desde adentro.')
        setEnviando(null)
        return
      }
      const fd = new FormData()
      fd.set('kind', kind)
      if (file) fd.set('photo', file)
      if (point) { fd.set('lat', String(point.lat)); fd.set('lng', String(point.lng)) }
      const res = await api.post('/api/attendance/clock', fd, { multipart: true })
      setRecord(res.record)
      const est = ESTADO[res.status]
      toast.success(kind === 'checkIn' ? 'Entrada registrada' : 'Salida registrada', est && res.status !== 'ON_TIME' ? `${est.label}${res.minutes ? ` · ${res.minutes} min` : ''}` : undefined)
    } catch (e) {
      toast.error('No se pudo marcar', e?.message)
    } finally {
      setEnviando(null)
    }
  }

  function pedirMarca(kind) {
    if (horario?.requirePhoto) { kindRef.current = kind; inputRef.current?.click() }
    else marcar(kind, null)
  }

  function onFoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) marcar(kindRef.current, file)
  }

  if (cargando) return <div className="mx-auto max-w-md p-4"><Skeleton className="h-64 w-full rounded-2xl" /></div>

  const entrada = record?.checkIn
  const salida = record?.checkOut
  const hoyDomingo = reloj.getDay() === 0

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <div>
        <h2 className="text-lg font-bold text-fore">Mi jornada</h2>
        <p className="text-sm text-mute">{reloj.toLocaleDateString('es-PY', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      <div className="rounded-2xl border border-ink-600 bg-ink p-5 text-center">
        <div className="font-mono text-5xl font-extrabold tabular-nums text-fore">
          {reloj.toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
        </div>
        {horario?.startTime
          ? <p className="mt-1 text-xs text-mute">Horario {horario.startTime} a {horario.endTime} · tolerancia {horario.toleranceMin} min</p>
          : <p className="mt-1 text-xs text-mute">Todavía no hay un horario cargado.</p>}

        <input ref={inputRef} type="file" accept="image/*" capture="user" hidden onChange={onFoto} />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button
            variant={entrada ? 'ghost' : undefined}
            disabled={Boolean(entrada) || enviando === 'checkIn' || hoyDomingo}
            onClick={() => pedirMarca('checkIn')}
            className="flex h-20 flex-col items-center justify-center gap-1"
          >
            {entrada ? <Clock className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
            <span className="font-bold">{entrada ? `Entrada ${HORA(entrada.at)}` : enviando === 'checkIn' ? 'Marcando…' : 'Marcar entrada'}</span>
            {entrada && entrada.status !== 'ON_TIME' && <span className="text-[11px]">{ESTADO[entrada.status]?.label}</span>}
            {!entrada && <span className="text-[11px] opacity-80">{horario?.requirePhoto ? 'se abre la cámara' : 'un toque'}</span>}
          </Button>
          <Button
            variant={salida ? 'ghost' : 'outline'}
            disabled={Boolean(salida) || !entrada || enviando === 'checkOut'}
            onClick={() => pedirMarca('checkOut')}
            className="flex h-20 flex-col items-center justify-center gap-1"
          >
            {salida ? <Clock className="h-5 w-5" /> : <LogOut className="h-5 w-5" />}
            <span className="font-bold">{salida ? `Salida ${HORA(salida.at)}` : enviando === 'checkOut' ? 'Marcando…' : 'Marcar salida'}</span>
            {salida && salida.status !== 'ON_TIME' && <span className="text-[11px]">{ESTADO[salida.status]?.label}</span>}
            {!salida && entrada && <span className="text-[11px] opacity-80">{horario?.requirePhoto ? 'se abre la cámara' : 'un toque'}</span>}
          </Button>
        </div>

        {hoyDomingo && <p className="mt-3 text-xs text-mute">Hoy es domingo.</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
        {horario?.requirePhoto && <Badge color="slate"><Camera className="mr-1 inline h-3 w-3" />Con foto</Badge>}
        {horario?.requireLocation && horario?.hasFence && <Badge color="blue"><MapPin className="mr-1 inline h-3 w-3" />Solo en el local</Badge>}
      </div>

      {isDemoRuntime && <Aviso tono="info">Vista previa: en la demo las marcas no se guardan.</Aviso>}
    </div>
  )
}
