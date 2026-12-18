import { prisma } from '../../../lib/prisma'
import { error, json } from '../../../lib/http'
import { requireSession, hasPermission } from '../../../lib/auth'
import { ahoraLocal, shapeRecord, RECORD_SELECT } from '../../../lib/asistencia-server'

// Asistencia del día para quien la gestiona: las marcas y el equipo activo, para
// que «sin marcar» también aparezca.
const DATE = /^\d{4}-\d{2}-\d{2}$/

export async function GET(request: Request) {
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:manage')) return error('No autorizado.', 403)

  const url = new URL(request.url)
  const date = url.searchParams.get('date') || ahoraLocal().date
  if (!DATE.test(date)) return error('Fecha inválida.')

  const [records, users] = await Promise.all([
    prisma.attendanceRecord.findMany({
      where: { tenantId: session.user.tenantId, date },
      select: { ...RECORD_SELECT, user: { select: { id: true, name: true } } },
      orderBy: { checkInAt: 'asc' },
    }),
    prisma.user.findMany({
      where: { tenantId: session.user.tenantId, status: 'ACTIVE' },
      select: { id: true, name: true, branchId: true, role: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return json({ date, records: records.map(shapeRecord), users })
}
