// Lógica pura de asistencia: resolución del horario, evaluación de la marca
// (a tiempo / retraso / salida anticipada) y geocerca. Sin dependencias de
// Prisma ni de red, para poder probarla sola.

export type AttendanceMarkStatus = 'ON_TIME' | 'LATE' | 'EARLY'

export interface ScheduleLike {
  userId?: string | null
  branchId?: string | null
  weekdays: number[]
  startTime: string
  endTime: string
  toleranceMin: number
  requirePhoto?: boolean
  requireLocation?: boolean
  latitude?: number | null
  longitude?: number | null
  geofenceRadiusM?: number | null
}

/** Minutos desde medianoche de una hora "HH:mm". */
export function minutesOfDay(hhmm: string): number {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/**
 * Elige el horario que aplica a una persona en un día, de lo más específico a
 * lo general: por persona (userId) → por sucursal (branchId) → de la tienda
 * (ambos null). `weekday`: 0 = domingo … 6 = sábado. Un horario con `weekdays`
 * vacío aplica todos los días.
 */
export function resolveSchedule<T extends ScheduleLike>(
  schedules: T[],
  opts: { userId: string; branchId?: string | null; weekday: number },
): T | null {
  const aplica = (s: T) => !s.weekdays?.length || s.weekdays.includes(opts.weekday)
  const rank = (s: T): number => {
    if (s.userId && s.userId === opts.userId) return 3
    if (!s.userId && s.branchId && s.branchId === opts.branchId) return 2
    if (!s.userId && !s.branchId) return 1
    return 0
  }
  let best: T | null = null
  let bestRank = 0
  for (const s of schedules) {
    if (!aplica(s)) continue
    const r = rank(s)
    if (r > bestRank) { best = s; bestRank = r }
  }
  return best
}

/**
 * Evalúa una marca contra el horario. En la entrada, pasada la hora + tolerancia
 * es retraso (minutos desde la hora de entrada). En la salida, antes de la hora
 * es salida anticipada (minutos que faltaban).
 */
export function evaluateMark(
  kind: 'checkIn' | 'checkOut',
  nowMinutes: number,
  schedule: Pick<ScheduleLike, 'startTime' | 'endTime' | 'toleranceMin'>,
): { status: AttendanceMarkStatus; minutes: number } {
  if (kind === 'checkIn') {
    const start = minutesOfDay(schedule.startTime)
    const limit = start + (Number(schedule.toleranceMin) || 0)
    const diff = nowMinutes - start
    return nowMinutes > limit
      ? { status: 'LATE', minutes: diff }
      : { status: 'ON_TIME', minutes: Math.max(0, diff) }
  }
  const end = minutesOfDay(schedule.endTime)
  const diff = end - nowMinutes
  return diff > 0 ? { status: 'EARLY', minutes: diff } : { status: 'ON_TIME', minutes: 0 }
}

/** Distancia en metros entre dos puntos (fórmula del haversine). */
export function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6_371_000
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export type FenceCheck =
  | { enforced: false; within: null; distanceM: number | null }
  | { enforced: true; within: boolean; distanceM: number }

/**
 * Chequea la geocerca. Solo se exige cuando el horario pide ubicación y tiene
 * centro cargado; si no hay centro, no bloquea (guarda las coordenadas sin más).
 */
export function checkGeofence(
  schedule: Pick<ScheduleLike, 'requireLocation' | 'latitude' | 'longitude' | 'geofenceRadiusM'>,
  point: { lat: number; lng: number } | null,
): FenceCheck {
  const hasCenter =
    typeof schedule.latitude === 'number' && typeof schedule.longitude === 'number'
  if (!schedule.requireLocation || !hasCenter) {
    return { enforced: false, within: null, distanceM: null }
  }
  if (!point) return { enforced: true, within: false, distanceM: Infinity }
  const distanceM = haversineMeters(
    { lat: schedule.latitude as number, lng: schedule.longitude as number },
    point,
  )
  const radius = Number(schedule.geofenceRadiusM) || 150
  return { enforced: true, within: distanceM <= radius, distanceM }
}

/** Día local "YYYY-MM-DD" en una zona IANA. */
export function attendanceDateKey(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const get = (t: string) => parts.find(p => p.type === t)?.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** Minutos locales desde medianoche en una zona IANA. */
export function localMinutes(date: Date, timezone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value || 0)
  return get('hour') * 60 + get('minute')
}

/** Día de la semana (0 = domingo … 6 = sábado) en una zona IANA. */
export function localWeekday(date: Date, timezone: string): number {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short' }).format(date)
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(name)
}
