import { prisma } from '../../../../lib/prisma'
import { error, json } from '../../../../lib/http'
import { requireSession, hasPermission } from '../../../../lib/auth'
import { ahoraLocal } from '../../../../lib/asistencia-server'

// Resumen mensual por persona: días marcados, retrasos y sus minutos, salidas
// anticipadas y días sin marcar la salida.
const MONTH = /^\d{4}-\d{2}$/

export async function GET(request: Request) {
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:manage')) return error('No autorizado.', 403)

  const url = new URL(request.url)
  const month = url.searchParams.get('month') || ahoraLocal().date.slice(0, 7)
  if (!MONTH.test(month)) return error('Mes inválido.')
  const hoy = ahoraLocal().date

  const [records, users] = await Promise.all([
    prisma.attendanceRecord.findMany({
      where: { tenantId: session.user.tenantId, date: { startsWith: `${month}-` } },
      select: { userId: true, date: true, checkInStatus: true, checkInMinutes: true, checkInAt: true, checkOutStatus: true, checkOutAt: true },
    }),
    prisma.user.findMany({ where: { tenantId: session.user.tenantId, status: 'ACTIVE' }, select: { id: true, name: true } }),
  ])

  const porUsuario = new Map<string, { dias: number; retrasos: number; minutosRetraso: number; salidasAnticipadas: number; sinSalida: number }>()
  const base = () => ({ dias: 0, retrasos: 0, minutosRetraso: 0, salidasAnticipadas: 0, sinSalida: 0 })
  for (const r of records) {
    const o = porUsuario.get(r.userId) ?? base()
    if (r.checkInAt) {
      o.dias++
      if (r.checkInStatus === 'LATE') { o.retrasos++; o.minutosRetraso += r.checkInMinutes || 0 }
      if (!r.checkOutAt && r.date < hoy) o.sinSalida++
    }
    if (r.checkOutStatus === 'EARLY') o.salidasAnticipadas++
    porUsuario.set(r.userId, o)
  }

  const filas = users.map(u => ({ userId: u.id, name: u.name, ...(porUsuario.get(u.id) ?? base()) }))
    .sort((a, b) => b.retrasos - a.retrasos || a.name.localeCompare(b.name))

  return json({ month, rows: filas })
}
