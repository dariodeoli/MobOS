import { prisma } from '../../../../lib/prisma'
import { error, json } from '../../../../lib/http'
import { requireSession, hasPermission } from '../../../../lib/auth'
import { moduloGuard } from '../../../../lib/modulos-guard'

// Horarios de trabajo: por sucursal o por persona, con foto y ubicación
// obligatorias configurables y centro de geocerca. Solo quien gestiona asistencia.
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

type Input = {
  id?: string | null
  branchId: string | null
  userId: string | null
  weekdays: number[]
  startTime: string
  endTime: string
  toleranceMin: number
  requirePhoto: boolean
  requireLocation: boolean
  latitude: number | null
  longitude: number | null
  geofenceRadiusM: number | null
}

function parse(raw: unknown): { ok: true; value: Input } | { ok: false; message: string } {
  const b = (raw ?? {}) as Record<string, unknown>
  const startTime = String(b.startTime || '')
  const endTime = String(b.endTime || '')
  if (!HHMM.test(startTime) || !HHMM.test(endTime)) return { ok: false, message: 'Las horas deben ser HH:mm.' }
  const weekdays = Array.isArray(b.weekdays) ? [...new Set(b.weekdays.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))] : []
  const toleranceMin = Math.max(0, Math.min(240, Math.round(Number(b.toleranceMin) || 0)))
  const lat = b.latitude === null || b.latitude === undefined || b.latitude === '' ? null : Number(b.latitude)
  const lng = b.longitude === null || b.longitude === undefined || b.longitude === '' ? null : Number(b.longitude)
  if (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) return { ok: false, message: 'Latitud inválida.' }
  if (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180)) return { ok: false, message: 'Longitud inválida.' }
  if ((lat === null) !== (lng === null)) return { ok: false, message: 'Cargá latitud y longitud juntas.' }
  const radius = b.geofenceRadiusM === null || b.geofenceRadiusM === undefined || b.geofenceRadiusM === '' ? null : Math.max(20, Math.min(5000, Math.round(Number(b.geofenceRadiusM) || 0)))
  return {
    ok: true,
    value: {
      id: b.id ? String(b.id) : null,
      branchId: b.branchId ? String(b.branchId) : null,
      userId: b.userId ? String(b.userId) : null,
      weekdays, startTime, endTime, toleranceMin,
      requirePhoto: b.requirePhoto !== false,
      requireLocation: b.requireLocation !== false,
      latitude: lat, longitude: lng, geofenceRadiusM: radius,
    },
  }
}

export async function GET(request: Request) {
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:manage')) return error('No autorizado.', 403)
  const schedules = await prisma.workSchedule.findMany({ where: { tenantId: session.user.tenantId }, orderBy: { createdAt: 'asc' } })
  return json(schedules)
}

// Reemplaza el conjunto completo de horarios de la tienda en una transacción.
export async function PUT(request: Request) {
  const apagado = await moduloGuard(request, 'agenda'); if (apagado) return apagado
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:manage')) return error('No autorizado.', 403)

  const body = await request.json().catch(() => null) as { schedules?: unknown } | null
  const lista = Array.isArray(body?.schedules) ? body!.schedules : null
  if (!lista) return error('Enviá la lista de horarios.')
  if (lista.length > 100) return error('Demasiados horarios.')

  const parsed: Input[] = []
  for (const raw of lista) {
    const r = parse(raw)
    if (!r.ok) return error(r.message)
    parsed.push(r.value)
  }
  // Validar que las sucursales y usuarios referidos sean del tenant.
  const branchIds = [...new Set(parsed.map(p => p.branchId).filter(Boolean) as string[])]
  const userIds = [...new Set(parsed.map(p => p.userId).filter(Boolean) as string[])]
  if (branchIds.length) {
    const n = await prisma.branch.count({ where: { tenantId: session.user.tenantId, id: { in: branchIds } } })
    if (n !== branchIds.length) return error('Alguna sucursal no es de la tienda.')
  }
  if (userIds.length) {
    const n = await prisma.user.count({ where: { tenantId: session.user.tenantId, id: { in: userIds } } })
    if (n !== userIds.length) return error('Algún usuario no es de la tienda.')
  }

  await prisma.$transaction(async tx => {
    await tx.workSchedule.deleteMany({ where: { tenantId: session.user.tenantId } })
    for (const p of parsed) {
      await tx.workSchedule.create({
        data: {
          tenantId: session.user.tenantId,
          branchId: p.branchId, userId: p.userId, weekdays: p.weekdays,
          startTime: p.startTime, endTime: p.endTime, toleranceMin: p.toleranceMin,
          requirePhoto: p.requirePhoto, requireLocation: p.requireLocation,
          latitude: p.latitude, longitude: p.longitude, geofenceRadiusM: p.geofenceRadiusM,
        },
      })
    }
  })
  await prisma.auditLog.create({ data: { tenantId: session.user.tenantId, userId: session.user.id, action: 'ATTENDANCE_SCHEDULES_UPDATED', entity: 'WorkSchedule', entityId: session.user.tenantId, metadata: { count: parsed.length } } })
  const schedules = await prisma.workSchedule.findMany({ where: { tenantId: session.user.tenantId }, orderBy: { createdAt: 'asc' } })
  return json(schedules)
}
