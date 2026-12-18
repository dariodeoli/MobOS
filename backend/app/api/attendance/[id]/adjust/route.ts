import { prisma } from '../../../../../lib/prisma'
import { error, json } from '../../../../../lib/http'
import { requireSession, hasPermission } from '../../../../../lib/auth'
import { moduloGuard } from '../../../../../lib/modulos-guard'
import { shapeRecord, RECORD_SELECT } from '../../../../../lib/asistencia-server'

type RouteContext = { params: Promise<{ id?: string }> }

// Corrección o justificación del dueño/encargado sobre una marca, con auditoría.
// `justifyIn`/`justifyOut` pasan la marca a «a tiempo» (ON_TIME) sin borrar el
// registro; `reason` es obligatorio y queda guardado.
export async function POST(request: Request, props: RouteContext) {
  const apagado = await moduloGuard(request, 'agenda'); if (apagado) return apagado
  const { id } = await props.params
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:manage')) return error('No autorizado.', 403)

  const recordId = (id || '').trim().slice(0, 128)
  if (!recordId) return error('Marca obligatoria.')
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 500) : ''
  if (!reason) return error('Escribí el motivo de la corrección.')
  const justifyIn = body?.justifyIn === true
  const justifyOut = body?.justifyOut === true

  const record = await prisma.attendanceRecord.findFirst({ where: { id: recordId, tenantId: session.user.tenantId }, select: { id: true, checkInAt: true, checkOutAt: true } })
  if (!record) return error('Marca no encontrada.', 404)

  const patch: Record<string, unknown> = {}
  if (justifyIn && record.checkInAt) { patch.checkInStatus = 'ON_TIME'; patch.checkInMinutes = 0 }
  if (justifyOut && record.checkOutAt) { patch.checkOutStatus = 'ON_TIME'; patch.checkOutMinutes = 0 }

  const [, updated] = await prisma.$transaction([
    prisma.attendanceAdjustment.create({ data: { tenantId: session.user.tenantId, recordId, byUserId: session.user.id, reason, detail: { justifyIn, justifyOut } } }),
    prisma.attendanceRecord.update({ where: { id: recordId }, data: patch, select: RECORD_SELECT }),
  ])
  await prisma.auditLog.create({ data: { tenantId: session.user.tenantId, userId: session.user.id, action: 'ATTENDANCE_ADJUSTED', entity: 'AttendanceRecord', entityId: recordId, metadata: { reason, justifyIn, justifyOut } } })

  return json({ ok: true, record: shapeRecord(updated) })
}
