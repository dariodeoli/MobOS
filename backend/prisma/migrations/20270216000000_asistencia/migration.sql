-- Asistencia del equipo: entrada y salida con foto, horario por sucursal/persona
-- y correcciones del dueño. Aditiva, idempotente y re-ejecutable.

DO $$ BEGIN
  CREATE TYPE "AttendanceMarkStatus" AS ENUM ('ON_TIME', 'LATE', 'EARLY');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Horario de trabajo (persona → sucursal → tienda).
CREATE TABLE IF NOT EXISTS "WorkSchedule" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "branchId" TEXT,
    "userId" TEXT,
    "weekdays" INTEGER[],
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "toleranceMin" INTEGER NOT NULL DEFAULT 0,
    "requirePhoto" BOOLEAN NOT NULL DEFAULT true,
    "requireLocation" BOOLEAN NOT NULL DEFAULT true,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "geofenceRadiusM" INTEGER DEFAULT 150,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "WorkSchedule_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "WorkSchedule" ADD COLUMN IF NOT EXISTS "requireLocation" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "WorkSchedule" ADD COLUMN IF NOT EXISTS "latitude" DOUBLE PRECISION;
ALTER TABLE "WorkSchedule" ADD COLUMN IF NOT EXISTS "longitude" DOUBLE PRECISION;
ALTER TABLE "WorkSchedule" ADD COLUMN IF NOT EXISTS "geofenceRadiusM" INTEGER DEFAULT 150;
CREATE INDEX IF NOT EXISTS "WorkSchedule_tenantId_userId_idx" ON "WorkSchedule"("tenantId", "userId");
CREATE INDEX IF NOT EXISTS "WorkSchedule_tenantId_branchId_idx" ON "WorkSchedule"("tenantId", "branchId");

-- Marca por persona y día (entrada + salida en el mismo registro).
CREATE TABLE IF NOT EXISTS "AttendanceRecord" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "branchId" TEXT,
    "date" TEXT NOT NULL,
    "scheduleStart" TEXT,
    "scheduleEnd" TEXT,
    "toleranceMin" INTEGER,
    "checkInAt" TIMESTAMP(3),
    "checkInStatus" "AttendanceMarkStatus",
    "checkInMinutes" INTEGER,
    "checkInPhotoKey" TEXT,
    "checkInPhotoData" BYTEA,
    "checkInPhotoMime" TEXT,
    "checkInLat" DOUBLE PRECISION,
    "checkInLng" DOUBLE PRECISION,
    "checkInWithinFence" BOOLEAN,
    "checkOutAt" TIMESTAMP(3),
    "checkOutStatus" "AttendanceMarkStatus",
    "checkOutMinutes" INTEGER,
    "checkOutPhotoKey" TEXT,
    "checkOutPhotoData" BYTEA,
    "checkOutPhotoMime" TEXT,
    "checkOutLat" DOUBLE PRECISION,
    "checkOutLng" DOUBLE PRECISION,
    "checkOutWithinFence" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AttendanceRecord_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "AttendanceRecord" ADD COLUMN IF NOT EXISTS "checkInLat" DOUBLE PRECISION;
ALTER TABLE "AttendanceRecord" ADD COLUMN IF NOT EXISTS "checkInLng" DOUBLE PRECISION;
ALTER TABLE "AttendanceRecord" ADD COLUMN IF NOT EXISTS "checkInWithinFence" BOOLEAN;
ALTER TABLE "AttendanceRecord" ADD COLUMN IF NOT EXISTS "checkOutLat" DOUBLE PRECISION;
ALTER TABLE "AttendanceRecord" ADD COLUMN IF NOT EXISTS "checkOutLng" DOUBLE PRECISION;
ALTER TABLE "AttendanceRecord" ADD COLUMN IF NOT EXISTS "checkOutWithinFence" BOOLEAN;
CREATE UNIQUE INDEX IF NOT EXISTS "AttendanceRecord_tenantId_userId_date_key" ON "AttendanceRecord"("tenantId", "userId", "date");
CREATE INDEX IF NOT EXISTS "AttendanceRecord_tenantId_date_idx" ON "AttendanceRecord"("tenantId", "date");
CREATE INDEX IF NOT EXISTS "AttendanceRecord_tenantId_branchId_date_idx" ON "AttendanceRecord"("tenantId", "branchId", "date");

-- Correcciones del dueño/encargado (auditoría).
CREATE TABLE IF NOT EXISTS "AttendanceAdjustment" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "byUserId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "detail" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AttendanceAdjustment_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AttendanceAdjustment_tenantId_recordId_idx" ON "AttendanceAdjustment"("tenantId", "recordId");

-- Claves foráneas (idempotentes).
DO $$ BEGIN
  ALTER TABLE "WorkSchedule" ADD CONSTRAINT "WorkSchedule_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "WorkSchedule" ADD CONSTRAINT "WorkSchedule_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "WorkSchedule" ADD CONSTRAINT "WorkSchedule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "AttendanceRecord" ADD CONSTRAINT "AttendanceRecord_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "AttendanceRecord" ADD CONSTRAINT "AttendanceRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "AttendanceRecord" ADD CONSTRAINT "AttendanceRecord_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "AttendanceAdjustment" ADD CONSTRAINT "AttendanceAdjustment_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "AttendanceAdjustment" ADD CONSTRAINT "AttendanceAdjustment_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "AttendanceRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER TABLE "AttendanceAdjustment" ADD CONSTRAINT "AttendanceAdjustment_byUserId_fkey" FOREIGN KEY ("byUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
