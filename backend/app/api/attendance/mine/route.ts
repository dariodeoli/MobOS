import { prisma } from '../../../../lib/prisma'
import { error, json } from '../../../../lib/http'
import { requireSession, hasPermission } from '../../../../lib/auth'
import { sucursalEfectiva } from '../../../../lib/sucursal-efectiva'
import { ahoraLocal, horarioVigente, shapeRecord, RECORD_SELECT } from '../../../../lib/asistencia-server'

// Mi jornada de hoy: el estado de mi marca y lo que mi horario exige, para la
// pantalla del celular. Cada uno ve lo suyo.
export async function GET(request: Request) {
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:clock')) return error('No autorizado.', 403)

  const branchId = await sucursalEfectiva(session)
  const { date, weekday } = ahoraLocal()
  const horario = await horarioVigente(session.user.tenantId, session.user.id, branchId, weekday)
  const record = await prisma.attendanceRecord.findUnique({
    where: { tenantId_userId_date: { tenantId: session.user.tenantId, userId: session.user.id, date } },
    select: RECORD_SELECT,
  })

  return json({
    date,
    record: record ? shapeRecord(record) : null,
    horario: horario
      ? {
          startTime: horario.startTime, endTime: horario.endTime, toleranceMin: horario.toleranceMin,
          requirePhoto: horario.requirePhoto, requireLocation: horario.requireLocation,
          hasFence: typeof horario.latitude === 'number' && typeof horario.longitude === 'number',
          geofenceRadiusM: horario.geofenceRadiusM,
        }
      : { startTime: '', endTime: '', toleranceMin: 0, requirePhoto: true, requireLocation: false, hasFence: false, geofenceRadiusM: null },
  })
}
