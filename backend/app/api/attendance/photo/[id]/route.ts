import { createHash } from 'node:crypto'
import { prisma } from '../../../../../lib/prisma'
import { error } from '../../../../../lib/http'
import { requireSession, hasPermission } from '../../../../../lib/auth'
import { readAttachment } from '../../../../../lib/attachment-storage'

type RouteContext = { params: Promise<{ id?: string }> }

// Foto de una marca (entrada o salida). La ve quien gestiona la asistencia, o la
// propia persona. Los bytes salen del volumen de adjuntos con respaldo en base.
export async function GET(request: Request, props: RouteContext) {
  const { id } = await props.params
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  const recordId = (id || '').trim().slice(0, 128)
  if (!recordId) return error('Marca obligatoria.')
  const mark = new URL(request.url).searchParams.get('mark') === 'out' ? 'out' : 'in'

  const record = await prisma.attendanceRecord.findFirst({
    where: { id: recordId, tenantId: session.user.tenantId },
    select: { userId: true, checkInPhotoKey: true, checkInPhotoData: true, checkInPhotoMime: true, checkOutPhotoKey: true, checkOutPhotoData: true, checkOutPhotoMime: true },
  })
  if (!record) return error('Marca no encontrada.', 404)
  const propia = record.userId === session.user.id
  if (!propia && !hasPermission(session.user, 'attendance:manage')) return error('No autorizado.', 403)

  const mime = mark === 'out' ? record.checkOutPhotoMime : record.checkInPhotoMime
  const key = mark === 'out' ? record.checkOutPhotoKey : record.checkInPhotoKey
  const data = mark === 'out' ? record.checkOutPhotoData : record.checkInPhotoData
  if (!mime) return error('La marca no tiene foto.', 404)

  const bytes = await readAttachment({ storageKey: key, data: data ?? new Uint8Array() })
  const etag = `"${createHash('sha256').update(bytes).digest('hex').slice(0, 32)}"`
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'private, no-cache' } })
  return new Response(bytes, {
    headers: {
      'Content-Type': mime,
      'Content-Length': String(bytes.byteLength),
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-cache',
      ETag: etag,
    },
  })
}
