import { pool } from './pool.js';
import bcrypt from 'bcryptjs';

// ─── Usuarios iniciales ───────────────────────────────────────────────────────
const USERS = [
  { id: 'usr-001', name: 'Carlos Mendoza', email: 'admin@iso27001.com',    password: 'admin123',        role: 'admin' },
  { id: 'usr-002', name: 'María García',   email: 'auditor@iso27001.com',  password: 'auditor123',      role: 'auditor' },
  { id: 'usr-003', name: 'Roberto Silva',  email: 'contacto@techcorp.com', password: 'techcorp123',     role: 'company', company_name: 'TechCorp S.A.' },
  { id: 'usr-004', name: 'Ana Torres',     email: 'admin@datasystems.com', password: 'datasystems123', role: 'company', company_name: 'DataSystems Inc.' },
];

// ─── Auditorías iniciales ─────────────────────────────────────────────────────
const AUDITS = [
  { id: '1', company_name: 'TechCorp S.A.',    scope: 'Sistema de gestión integral de TI',  status: 'in-progress', auditor: 'María García',   created_at: '2026-03-15', due_date: '2026-05-15' },
  { id: '2', company_name: 'DataSystems Inc.', scope: 'Infraestructura de TI y nube',       status: 'in-progress', auditor: 'Carlos Mendoza', created_at: '2026-04-01', due_date: '2026-06-01' },
  { id: '3', company_name: 'SecureBank',       scope: 'Aplicaciones bancarias y core',       status: 'completed',   auditor: 'María García',   created_at: '2026-02-10', completed_at: '2026-03-25' },
  { id: '4', company_name: 'CloudServices Inc.', scope: 'Plataforma SaaS y APIs',            status: 'in-progress', auditor: 'Carlos Mendoza', created_at: '2026-04-05', due_date: '2026-06-30' },
];

// ─── Controles por auditoría ──────────────────────────────────────────────────
const AUDIT_CONTROLS = [
  // Auditoría 1 - TechCorp
  { audit_id: '1', control_id: 'A.5.1',  status: 'compliant',     observations: 'Política publicada y comunicada.' },
  { audit_id: '1', control_id: 'A.5.2',  status: 'compliant',     observations: 'Roles definidos en documento.' },
  { audit_id: '1', control_id: 'A.5.3',  status: 'in-progress',   observations: 'Segregación parcialmente implementada.' },
  { audit_id: '1', control_id: 'A.5.9',  status: 'compliant',     observations: 'Inventario actualizado.' },
  { audit_id: '1', control_id: 'A.6.1',  status: 'compliant',     observations: 'Proceso de selección documentado.' },
  { audit_id: '1', control_id: 'A.6.3',  status: 'non-compliant', observations: 'No se ha implementado capacitación formal.' },
  { audit_id: '1', control_id: 'A.7.1',  status: 'compliant',     observations: 'Perímetros físicos definidos.' },
  { audit_id: '1', control_id: 'A.7.2',  status: 'compliant',     observations: 'Controles de acceso físico en lugar.' },
  { audit_id: '1', control_id: 'A.8.1',  status: 'compliant',     observations: 'Dispositivos gestionados.' },
  { audit_id: '1', control_id: 'A.8.2',  status: 'non-compliant', observations: 'No existe gestión formal de accesos privilegiados.' },
  { audit_id: '1', control_id: 'A.8.5',  status: 'compliant',     observations: 'MFA implementado.' },
  { audit_id: '1', control_id: 'A.8.13', status: 'compliant',     observations: 'Backups diarios verificados.' },
  // Auditoría 2 - DataSystems
  { audit_id: '2', control_id: 'A.5.1',  status: 'compliant',   observations: 'Políticas revisadas.' },
  { audit_id: '2', control_id: 'A.5.15', status: 'compliant',   observations: 'Control de acceso documentado.' },
  { audit_id: '2', control_id: 'A.6.3',  status: 'in-progress', observations: 'Capacitación en progreso.' },
  { audit_id: '2', control_id: 'A.8.5',  status: 'compliant',   observations: 'Autenticación MFA configurada.' },
  { audit_id: '2', control_id: 'A.8.7',  status: 'compliant',   observations: 'Antivirus actualizado.' },
  // Auditoría 4 - CloudServices
  { audit_id: '4', control_id: 'A.5.1',  status: 'compliant',   observations: 'Políticas en lugar.' },
  { audit_id: '4', control_id: 'A.8.20', status: 'compliant',   observations: 'Redes segmentadas.' },
  { audit_id: '4', control_id: 'A.8.22', status: 'in-progress', observations: 'Segregación en proceso.' },
];

// ─── Controles para SecureBank (todos compliant) ──────────────────────────────
const ISO_IDS = [
  'A.5.1','A.5.2','A.5.3','A.5.4','A.5.5','A.5.6','A.5.7','A.5.8','A.5.9','A.5.10',
  'A.5.11','A.5.12','A.5.13','A.5.14','A.5.15','A.5.16','A.5.17','A.5.18','A.5.19','A.5.20',
  'A.5.21','A.5.22','A.5.23','A.5.24','A.5.25','A.5.26','A.5.27','A.5.28','A.5.29','A.5.30',
  'A.5.31','A.5.32','A.5.33','A.5.34','A.5.35','A.5.36','A.5.37',
  'A.6.1','A.6.2','A.6.3','A.6.4','A.6.5','A.6.6','A.6.7','A.6.8',
  'A.7.1','A.7.2','A.7.3','A.7.4','A.7.5','A.7.6','A.7.7','A.7.8','A.7.9','A.7.10','A.7.11','A.7.12','A.7.13','A.7.14',
  'A.8.1','A.8.2','A.8.3','A.8.4','A.8.5','A.8.6','A.8.7','A.8.8','A.8.9','A.8.10',
  'A.8.11','A.8.12','A.8.13','A.8.14','A.8.15','A.8.16','A.8.17','A.8.18','A.8.19','A.8.20',
  'A.8.21','A.8.22','A.8.23','A.8.24','A.8.25','A.8.26','A.8.27','A.8.28','A.8.29','A.8.30',
  'A.8.31','A.8.32','A.8.33','A.8.34',
];
for (const id of ISO_IDS) {
  AUDIT_CONTROLS.push({ audit_id: '3', control_id: id, status: 'compliant', observations: 'Cumple con los requisitos.' });
}

// ─── Evidencias ───────────────────────────────────────────────────────────────
const EVIDENCES = [
  { id: '1', name: 'Política de Seguridad de la Información v2.1.pdf', control_id: 'A.5.1', control_title: 'Políticas de seguridad',       company: 'TechCorp S.A.',    uploaded_at: '2026-04-07', uploaded_by: 'admin@iso27001.com',     file_size: '2.3 MB',  file_type: 'PDF'   },
  { id: '2', name: 'Matriz de Roles y Responsabilidades.xlsx',          control_id: 'A.5.2', control_title: 'Roles y responsabilidades',    company: 'TechCorp S.A.',    uploaded_at: '2026-04-06', uploaded_by: 'auditor@iso27001.com',   file_size: '156 KB', file_type: 'Excel' },
  { id: '3', name: 'Certificados de Capacitación 2026.zip',             control_id: 'A.6.3', control_title: 'Concienciación',               company: 'DataSystems Inc.', uploaded_at: '2026-04-05', uploaded_by: 'rrhh@datasystems.com',   file_size: '8.7 MB',  file_type: 'ZIP'   },
  { id: '4', name: 'Registro de Control de Acceso Físico.pdf',          control_id: 'A.7.2', control_title: 'Acceso físico',                company: 'TechCorp S.A.',    uploaded_at: '2026-04-04', uploaded_by: 'seguridad@techcorp.com', file_size: '1.1 MB',  file_type: 'PDF'   },
  { id: '5', name: 'Configuración Autenticación MFA.docx',              control_id: 'A.8.5', control_title: 'Autenticación segura',         company: 'DataSystems Inc.', uploaded_at: '2026-04-03', uploaded_by: 'ti@datasystems.com',     file_size: '445 KB', file_type: 'Word'  },
  { id: '6', name: 'Procedimiento de Selección de Personal.pdf',        control_id: 'A.6.1', control_title: 'Selección de personal',        company: 'TechCorp S.A.',    uploaded_at: '2026-04-02', uploaded_by: 'rrhh@techcorp.com',      file_size: '890 KB', file_type: 'PDF'   },
  { id: '7', name: 'Contratos con cláusulas de confidencialidad.zip',   control_id: 'A.6.2', control_title: 'Condiciones de empleo',        company: 'SecureBank',       uploaded_at: '2026-04-01', uploaded_by: 'legal@securebank.com',   file_size: '3.4 MB',  file_type: 'ZIP'   },
];

// ─── Riesgos ──────────────────────────────────────────────────────────────────
const RISKS = [
  { id: '1', name: 'Falta de capacitación en seguridad',          control_id: 'A.6.3', control_title: 'Concienciación y capacitación',    audit_id: '1', company_name: 'TechCorp S.A.',    probability: 'high',   impact: 'high',   level: 'critical', status: 'pending',     description: 'El personal no cuenta con capacitación adecuada, aumentando el riesgo de incidentes.', created_at: '2026-04-05', auto_generated: true },
  { id: '2', name: 'Gestión inadecuada de accesos privilegiados', control_id: 'A.8.2', control_title: 'Derechos de acceso privilegiado',  audit_id: '1', company_name: 'TechCorp S.A.',    probability: 'high',   impact: 'high',   level: 'critical', status: 'in-progress', description: 'No existe un proceso formal para la gestión de cuentas con privilegios administrativos.', created_at: '2026-04-03', mitigation_plan: 'Implementar sistema PAM', auto_generated: true },
  { id: '3', name: 'Segregación de funciones incompleta',         control_id: 'A.5.3', control_title: 'Segregación de funciones',         audit_id: '1', company_name: 'TechCorp S.A.',    probability: 'medium', impact: 'high',   level: 'high',     status: 'pending',     description: 'Algunas funciones críticas no están adecuadamente segregadas.', created_at: '2026-04-01', auto_generated: true },
  { id: '4', name: 'Capacitación de personal en proceso',         control_id: 'A.6.3', control_title: 'Concienciación y capacitación',    audit_id: '2', company_name: 'DataSystems Inc.', probability: 'medium', impact: 'medium', level: 'medium',   status: 'in-progress', description: 'Programa de capacitación iniciado pero no completado.', created_at: '2026-03-28', auto_generated: true },
];

async function seed() {
  console.log('🌱 Insertando datos iniciales...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Usuarios (con contraseñas hasheadas)
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      await client.query(
        `INSERT INTO users (id, name, email, password, role, company_name)
         VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
        [u.id, u.name, u.email, hash, u.role, u.company_name || null]
      );
    }
    console.log('  ✅ Usuarios insertados');

    // Auditorías
    for (const a of AUDITS) {
      await client.query(
        `INSERT INTO audits (id, company_name, scope, status, auditor, created_at, due_date, completed_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [a.id, a.company_name, a.scope, a.status, a.auditor, a.created_at, a.due_date || null, a.completed_at || null]
      );
    }
    console.log('  ✅ Auditorías insertadas');

    // Controles
    for (const c of AUDIT_CONTROLS) {
      await client.query(
        `INSERT INTO audit_controls (audit_id, control_id, status, observations)
         VALUES ($1,$2,$3,$4) ON CONFLICT (audit_id, control_id) DO NOTHING`,
        [c.audit_id, c.control_id, c.status, c.observations]
      );
    }
    console.log('  ✅ Controles insertados');

    // Evidencias
    for (const e of EVIDENCES) {
      await client.query(
        `INSERT INTO evidences (id, name, control_id, control_title, company, uploaded_at, uploaded_by, file_size, file_type)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
        [e.id, e.name, e.control_id, e.control_title, e.company, e.uploaded_at, e.uploaded_by, e.file_size, e.file_type]
      );
    }
    console.log('  ✅ Evidencias insertadas');

    // Riesgos
    for (const r of RISKS) {
      await client.query(
        `INSERT INTO risks (id, name, control_id, control_title, audit_id, company_name, probability, impact, level, status, description, mitigation_plan, auto_generated, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT (id) DO NOTHING`,
        [r.id, r.name, r.control_id, r.control_title, r.audit_id, r.company_name, r.probability, r.impact, r.level, r.status, r.description, r.mitigation_plan || null, r.auto_generated, r.created_at]
      );
    }
    console.log('  ✅ Riesgos insertados');

    await client.query('COMMIT');
    console.log('\n✅ Seed completado exitosamente');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error en seed:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
