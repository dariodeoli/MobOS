import assert from 'node:assert/strict'
import test from 'node:test'
import {
  minutesOfDay,
  resolveSchedule,
  evaluateMark,
  haversineMeters,
  checkGeofence,
  attendanceDateKey,
  localWeekday,
} from '../lib/asistencia'

test('minutesOfDay convierte "HH:mm" a minutos', () => {
  assert.equal(minutesOfDay('07:40'), 460)
  assert.equal(minutesOfDay('00:00'), 0)
  assert.equal(minutesOfDay('16:00'), 960)
})

test('resolveSchedule elige persona antes que sucursal antes que tienda', () => {
  const schedules = [
    { userId: null, branchId: null, weekdays: [], startTime: '08:00', endTime: '17:00', toleranceMin: 10 },
    { userId: null, branchId: 'b1', weekdays: [], startTime: '07:40', endTime: '16:00', toleranceMin: 15 },
    { userId: 'u1', branchId: null, weekdays: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '18:00', toleranceMin: 5 },
  ]
  const porPersona = resolveSchedule(schedules, { userId: 'u1', branchId: 'b1', weekday: 1 })
  assert.equal(porPersona?.startTime, '09:00')
  // El horario de la persona no aplica el domingo (weekday 0): cae al de la sucursal.
  const domingo = resolveSchedule(schedules, { userId: 'u1', branchId: 'b1', weekday: 0 })
  assert.equal(domingo?.startTime, '07:40')
  // Otra persona sin horario propio usa el de la sucursal.
  const otra = resolveSchedule(schedules, { userId: 'u2', branchId: 'b1', weekday: 3 })
  assert.equal(otra?.startTime, '07:40')
  // Sin sucursal, el de la tienda.
  const sinSuc = resolveSchedule(schedules, { userId: 'u2', branchId: null, weekday: 3 })
  assert.equal(sinSuc?.startTime, '08:00')
})

test('evaluateMark marca retraso pasada la tolerancia', () => {
  const s = { startTime: '07:40', endTime: '16:00', toleranceMin: 15 }
  // 07:50 está dentro de la tolerancia → a tiempo, con los minutos desde la hora.
  assert.deepEqual(evaluateMark('checkIn', minutesOfDay('07:50'), s), { status: 'ON_TIME', minutes: 10 })
  // 07:56 pasó 07:40 + 15 → retraso de 16 minutos.
  assert.deepEqual(evaluateMark('checkIn', minutesOfDay('07:56'), s), { status: 'LATE', minutes: 16 })
  // Llegar antes nunca es retraso.
  assert.deepEqual(evaluateMark('checkIn', minutesOfDay('07:30'), s), { status: 'ON_TIME', minutes: 0 })
})

test('evaluateMark marca salida anticipada antes de la hora', () => {
  const s = { startTime: '07:40', endTime: '16:00', toleranceMin: 15 }
  assert.deepEqual(evaluateMark('checkOut', minutesOfDay('15:30'), s), { status: 'EARLY', minutes: 30 })
  assert.deepEqual(evaluateMark('checkOut', minutesOfDay('16:10'), s), { status: 'ON_TIME', minutes: 0 })
})

test('haversineMeters mide distancias cortas con sensatez', () => {
  // ~111 m por 0.001° de latitud.
  const d = haversineMeters({ lat: -25.5, lng: -54.6 }, { lat: -25.501, lng: -54.6 })
  assert.ok(d > 105 && d < 118, `distancia ${d}`)
})

test('checkGeofence bloquea fuera del radio y no exige sin centro', () => {
  const conCentro = { requireLocation: true, latitude: -25.5, longitude: -54.6, geofenceRadiusM: 150 }
  const dentro = checkGeofence(conCentro, { lat: -25.5005, lng: -54.6 })
  assert.equal(dentro.enforced, true)
  assert.equal(dentro.within, true)
  const fuera = checkGeofence(conCentro, { lat: -25.52, lng: -54.6 })
  assert.equal(fuera.within, false)
  // Sin centro cargado no se exige, aunque requireLocation esté activo.
  const sinCentro = checkGeofence({ requireLocation: true, latitude: null, longitude: null, geofenceRadiusM: 150 }, null)
  assert.equal(sinCentro.enforced, false)
  assert.equal(sinCentro.within, null)
})

test('attendanceDateKey y localWeekday usan la zona horaria', () => {
  // 2026-12-02 02:00 UTC es todavía el 1 de diciembre en Asunción (UTC-3).
  const d = new Date('2026-12-02T02:00:00Z')
  assert.equal(attendanceDateKey(d, 'America/Asuncion'), '2026-12-01')
  // 1 de diciembre de 2026 es martes (weekday 2).
  assert.equal(localWeekday(d, 'America/Asuncion'), 2)
})
