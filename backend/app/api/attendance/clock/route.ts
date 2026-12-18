import { createHash } from 'node:crypto'
import { prisma } from '../../../../lib/prisma'
import { error, json } from '../../../../lib/http'
import { requireSession, hasPermission } from '../../../../lib/auth'
import { saveAttachment } from '../../../../lib/attachment-storage'
import { moduloGuard } from '../../../../lib/modulos-guard'
import { sucursalEfectiva, recordarSucursalUsada } from '../../../../lib/sucursal-efectiva'
import { evaluateMark, checkGeofence } from '../../../../lib/asistencia'
import { ahoraLocal, horarioVigente, shapeRecord, RECORD_SELECT } from '../../../../lib/asistencia-server'

// Marca de entrada o salida con foto y ubicación. La hora la pone el servidor;
// la identidad sale de la sesión. Si el horario pide ubicación y tiene centro
// cargado, fuera del radio no se deja marcar.
const MAX_PHOTO_BYTES = 1_500_000
const MIME_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const AREA = 'attendance-photos'

// Horario por defecto cuando la tienda todavía no cargó ninguno: pide foto, no
// exige ubicación (no hay centro) y no evalúa retrasos.
const HORARIO_DEFECTO = { startTime: '', endTime: '', toleranceMin: 0, requirePhoto: true, requireLocation: false, latitude: null, longitude: null, geofenceRadiusM: null }

function magicOk(bytes: Uint8Array, mime: string) {
  if (mime === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (mime === 'image/png') return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)
  if (mime === 'image/webp') return bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP'
  return false
}

type FotoOk = { ok: true; data: Uint8Array<ArrayBuffer>; mime: string; sha256: string }
async function leerFoto(value: FormDataEntryValue | null): Promise<FotoOk | { ok: false; message: string }> {
  if (!value || typeof value === 'string' || typeof value.arrayBuffer !== 'function') return { ok: false, message: 'Falta la foto.' }
  const mime = value.type.trim().toLowerCase()
  if (!MIME_EXT[mime]) return { ok: false, message: 'La foto debe ser JPG, PNG o WebP.' }
  if (value.size > MAX_PHOTO_BYTES) return { ok: false, message: 'La foto supera el límite de 1,5 MB.' }
  const raw = new Uint8Array(await value.arrayBuffer())
  if (!raw.byteLength) return { ok: false, message: 'La foto no puede estar vacía.' }
  if (raw.byteLength > MAX_PHOTO_BYTES) return { ok: false, message: 'La foto supera el límite de 1,5 MB.' }
  if (!magicOk(raw, mime)) return { ok: false, message: 'El contenido de la foto no coincide con su tipo.' }
  // Copia con ArrayBuffer propio: Prisma espera Uint8Array<ArrayBuffer>.
  const data = new Uint8Array(raw.byteLength)
  data.set(raw)
  return { ok: true, data, mime, sha256: createHash('sha256').update(raw).digest('hex') }
}

const coord = (v: FormDataEntryValue | null) => {
  const n = Number(typeof v === 'string' ? v : NaN)
  return Number.isFinite(n) ? n : null
}

export async function POST(request: Request) {
  const apagado = await moduloGuard(request, 'agenda'); if (apagado) return apagado
  const session = await requireSession(request)
  if (!session) return error('Falta sesión.', 401)
  if (!hasPermission(session.user, 'attendance:clock')) return error('No autorizado.', 403)

  const form = await request.formData().catch(() => null)
  if (!form) return error('Pedido inválido.')
  const kind = String(form.get('kind') || '')
  if (kind !== 'checkIn' && kind !== 'checkOut') return error('Marca inválida.')

  const branchId = await sucursalEfectiva(session)
  const now = new Date()
  const { date, minutes, weekday } = ahoraLocal(now)
  const horario = (await horarioVigente(session.user.tenantId, session.user.id, branchId, weekday)) ?? HORARIO_DEFECTO
  const point = (() => {
    const lat = coord(form.get('lat')), lng = coord(form.get('lng'))
    return lat !== null && lng !== null ? { lat, lng } : null
  })()

  // Geocerca: solo bloquea si el horario la exige y tiene centro cargado.
  const fence = checkGeofence(horario, point)
  if (fence.enforced && !fence.within) {
    if (!point) return error('Activá la ubicación para marcar dentro del local.', 403)
    return error(`Estás a ${Math.round(fence.distanceM)} m del local. Acercate para marcar.`, 403)
  }

  // No pisar una marca ya hecha hoy.
  const existente = await prisma.attendanceRecord.findUnique({
    where: { tenantId_userId_date: { tenantId: session.user.tenantId, userId: session.user.id, date } },
    select: { id: true, checkInAt: true, checkOutAt: true },
  })
  if (kind === 'checkIn' && existente?.checkInAt) return error('Ya marcaste la entrada hoy.')
  if (kind === 'checkOut' && existente?.checkOutAt) return error('Ya marcaste la salida hoy.')

  // Foto, obligatoria salvo que la tienda la apague.
  let foto: FotoOk | null = null
  if (horario.requirePhoto) {
    const leida = await leerFoto(form.get('photo'))
    if (!leida.ok) return error(leida.message)
    foto = leida
  }

  const puedeEvaluar = Boolean(horario.startTime && horario.endTime)
  const evaluado = puedeEvaluar ? evaluateMark(kind, minutes, horario) : { status: 'ON_TIME' as const, minutes: 0 }

  let storageKey: string | null = null
  if (foto) {
    const saved = await saveAttachment({ tenantId: session.user.tenantId, area: AREA, fileName: `${date}-${kind}.${MIME_EXT[foto.mime]}`, mimeType: foto.mime, sha256: foto.sha256, data: foto.data })
    storageKey = saved.storageKey
  }

  const marca = kind === 'checkIn'
    ? {
        checkInAt: now, checkInStatus: evaluado.status, checkInMinutes: evaluado.minutes,
        checkInPhotoKey: storageKey, checkInPhotoData: foto?.data ?? null, checkInPhotoMime: foto?.mime ?? null,
        checkInLat: point?.lat ?? null, checkInLng: point?.lng ?? null,
        checkInWithinFence: fence.enforced ? fence.within : null,
      }
    : {
        checkOutAt: now, checkOutStatus: evaluado.status, checkOutMinutes: evaluado.minutes,
        checkOutPhotoKey: storageKey, checkOutPhotoData: foto?.data ?? null, checkOutPhotoMime: foto?.mime ?? null,
        checkOutLat: point?.lat ?? null, checkOutLng: point?.lng ?? null,
        checkOutWithinFence: fence.enforced ? fence.within : null,
      }

  const snapshot = puedeEvaluar ? { scheduleStart: horario.startTime, scheduleEnd: horario.endTime, toleranceMin: horario.toleranceMin } : {}
  const record = await prisma.attendanceRecord.upsert({
    where: { tenantId_userId_date: { tenantId: session.user.tenantId, userId: session.user.id, date } },
    create: { tenantId: session.user.tenantId, userId: session.user.id, branchId, date, ...snapshot, ...marca },
    update: { ...marca, ...(existente?.checkInAt ? {} : snapshot) },
    select: RECORD_SELECT,
  })

  await recordarSucursalUsada({ tenantId: session.user.tenantId, userId: session.user.id, branchId })
  await prisma.auditLog.create({ data: { tenantId: session.user.tenantId, userId: session.user.id, action: kind === 'checkIn' ? 'ATTENDANCE_CHECK_IN' : 'ATTENDANCE_CHECK_OUT', entity: 'AttendanceRecord', entityId: record.id, metadata: { date, status: evaluado.status, minutes: evaluado.minutes, withinFence: fence.enforced ? fence.within : null } } })

  return json({ ok: true, record: shapeRecord(record), status: evaluado.status, minutes: evaluado.minutes })
}
