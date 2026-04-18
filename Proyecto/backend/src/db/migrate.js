import { pool } from './pool.js';

const SQL = `
-- ─── Usuarios ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  email        TEXT UNIQUE NOT NULL,
  password     TEXT NOT NULL,
  role         TEXT NOT NULL CHECK (role IN ('admin', 'auditor', 'company')),
  company_name TEXT,
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  last_login   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Agrega las columnas nuevas si la tabla ya existe (safe para re-ejecución)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name='users' AND column_name='status'
  ) THEN
    ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'
      CHECK (status IN ('active', 'inactive'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name='users' AND column_name='last_login'
  ) THEN
    ALTER TABLE users ADD COLUMN last_login TIMESTAMPTZ;
  END IF;
END
$$;

-- ─── Auditorías ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audits (
  id           TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  scope        TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('in-progress', 'completed')),
  auditor      TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  due_date     TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- ─── Controles evaluados por auditoría ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_controls (
  id           SERIAL PRIMARY KEY,
  audit_id     TEXT NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  control_id   TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('compliant', 'non-compliant', 'in-progress', 'not-evaluated')),
  observations TEXT DEFAULT '',
  evaluated_at TIMESTAMPTZ,
  UNIQUE (audit_id, control_id)
);

-- ─── Evidencias ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS evidences (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  control_id    TEXT NOT NULL,
  control_title TEXT NOT NULL,
  company       TEXT NOT NULL,
  uploaded_at   TIMESTAMPTZ DEFAULT NOW(),
  uploaded_by   TEXT NOT NULL,
  file_size     TEXT NOT NULL,
  file_type        TEXT NOT NULL CHECK (file_type IN ('PDF', 'Excel', 'Word', 'ZIP', 'Image')),
  stored_filename  TEXT
);

-- Migración: agregar stored_filename si la tabla ya existe sin esa columna
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'evidences' AND column_name = 'stored_filename'
  ) THEN
    ALTER TABLE evidences ADD COLUMN stored_filename TEXT;
  END IF;
END $$;

-- ─── Riesgos ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS risks (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  control_id       TEXT NOT NULL,
  control_title    TEXT NOT NULL,
  audit_id         TEXT REFERENCES audits(id) ON DELETE SET NULL,
  company_name     TEXT,
  probability      TEXT NOT NULL CHECK (probability IN ('low', 'medium', 'high')),
  impact           TEXT NOT NULL CHECK (impact IN ('low', 'medium', 'high')),
  level            TEXT NOT NULL CHECK (level IN ('low', 'medium', 'high', 'critical')),
  status           TEXT NOT NULL CHECK (status IN ('pending', 'in-progress', 'mitigated')),
  description      TEXT NOT NULL,
  mitigation_plan  TEXT,
  auto_generated   BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Índices para búsquedas frecuentes ───────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_audits_company    ON audits(company_name);
CREATE INDEX IF NOT EXISTS idx_controls_audit    ON audit_controls(audit_id);
CREATE INDEX IF NOT EXISTS idx_evidences_company ON evidences(company);
CREATE INDEX IF NOT EXISTS idx_risks_audit       ON risks(audit_id);
CREATE INDEX IF NOT EXISTS idx_risks_company     ON risks(company_name);
`;

async function migrate() {
  console.log('🔄 Ejecutando migraciones...');
  try {
    await pool.query(SQL);
    console.log('✅ Tablas creadas/actualizadas correctamente');
  } catch (err) {
    console.error('❌ Error en migración:', err.message);
    throw err;
  } finally {
    await pool.end();
  }
}

migrate();
