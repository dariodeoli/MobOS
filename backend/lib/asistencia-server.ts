// Apoyo de servidor para asistencia: zona horaria del negocio, resolución del
// horario vigente y serialización de la marca para el cliente (sin los bytes
// de la foto, que se sirven aparte).
import { prisma } from './prisma'
import {
  attendanceDateKey,
  localMinutes,
  localWeekday,
  resolveSchedule,
  type ScheduleLike,
} from './asistencia'

// App de Paraguay: un solo huso todo el año, igual que los cierres de delivery.
export const ZONA = 'America/Asuncion'

export function ahoraLocal(now: Date = new Date()) {
  return {
    date: attendanceDateKey(now, ZONA),
    minutes: localMinutes(now, ZONA),
    weekday: localWeekday(now, ZONA),
  }
}

export async function horariosDelTenant(tenantId: string) {
  return prisma.workSchedule.findMany({ where: { tenantId }, orderBy: { createdAt: 'asc' } })
}

export async function horarioVigente(
  tenantId: string,
  userId: string,
  branchId: string | null,
  weekday: number,
) {
  const schedules = await horariosDelTenant(tenantId)
  return resolveSchedule(schedules as unknown as (ScheduleLike & { id: string })[], {
    userId,
    branchId,
    weekday,
  })
}

type MarkFields = {
  at: Date | null
  status: 'ON_TIME' | 'LATE' | 'EARLY' | null
  minutes: number | null
  photoKey: string | null
  photoMime: string | null
  lat: number | null
  lng: number | null
  withinFence: boolean | null
}

function shapeMark(m: MarkFields) {
  if (!m.at) return null
  return {
    at: m.at,
    status: m.status,
    minutes: m.minutes,
    hasPhoto: Boolean(m.photoMime),
    lat: m.lat,
    lng: m.lng,
    withinFence: m.withinFence,
  }
}

export type RecordWithUser = {
  id: string
  userId: string
  branchId: string | null
  date: string
  scheduleStart: string | null
  scheduleEnd: string | null
  toleranceMin: number | null
  checkInAt: Date | null
  checkInStatus: 'ON_TIME' | 'LATE' | 'EARLY' | null
  checkInMinutes: number | null
  checkInPhotoKey: string | null
  checkInPhotoMime: string | null
  checkInLat: number | null
  checkInLng: number | null
  checkInWithinFence: boolean | null
  checkOutAt: Date | null
  checkOutStatus: 'ON_TIME' | 'LATE' | 'EARLY' | null
  checkOutMinutes: number | null
  checkOutPhotoKey: string | null
  checkOutPhotoMime: string | null
  checkOutLat: number | null
  checkOutLng: number | null
  checkOutWithinFence: boolean | null
  user?: { id: string; name: string } | null
}

export function shapeRecord(r: RecordWithUser) {
  return {
    id: r.id,
    userId: r.userId,
    user: r.user ? { id: r.user.id, name: r.user.name } : null,
    branchId: r.branchId,
    date: r.date,
    scheduleStart: r.scheduleStart,
    scheduleEnd: r.scheduleEnd,
    toleranceMin: r.toleranceMin,
    checkIn: shapeMark({
      at: r.checkInAt, status: r.checkInStatus, minutes: r.checkInMinutes,
      photoKey: r.checkInPhotoKey, photoMime: r.checkInPhotoMime,
      lat: r.checkInLat, lng: r.checkInLng, withinFence: r.checkInWithinFence,
    }),
    checkOut: shapeMark({
      at: r.checkOutAt, status: r.checkOutStatus, minutes: r.checkOutMinutes,
      photoKey: r.checkOutPhotoKey, photoMime: r.checkOutPhotoMime,
      lat: r.checkOutLat, lng: r.checkOutLng, withinFence: r.checkOutWithinFence,
    }),
  }
}

export const RECORD_SELECT = {
  id: true, userId: true, branchId: true, date: true,
  scheduleStart: true, scheduleEnd: true, toleranceMin: true,
  checkInAt: true, checkInStatus: true, checkInMinutes: true, checkInPhotoKey: true, checkInPhotoMime: true, checkInLat: true, checkInLng: true, checkInWithinFence: true,
  checkOutAt: true, checkOutStatus: true, checkOutMinutes: true, checkOutPhotoKey: true, checkOutPhotoMime: true, checkOutLat: true, checkOutLng: true, checkOutWithinFence: true,
} as const
