import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

// ─── Helper: fetch audit with its controls ────────────────────────────────────
async function getAuditWithControls(id) {
  const auditRes = await pool.query('SELECT * FROM audits WHERE id = $1', [id]);
  if (!auditRes.rows[0]) return null;

  const controlsRes = await pool.query(
    `SELECT control_id AS "controlId", status, observations, evaluated_at AS "evaluatedAt" FROM audit_controls WHERE audit_id = $1 AND status != 'not-evaluated'`,
    [id]
  );

  const a = auditRes.rows[0];
  return {
    id: a.id,
    companyName: a.company_name,
    scope: a.scope,
    status: a.status,
    auditor: a.auditor,
    createdAt: a.created_at,
    dueDate: a.due_date,
    completedAt: a.completed_at,
    controls: controlsRes.rows,
  };
}

// GET /api/audits
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM audits ORDER BY created_at DESC');
    const audits = await Promise.all(result.rows.map(a => getAuditWithControls(a.id)));
    res.json(audits);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo auditorías' });
  }
});

// GET /api/audits/:id
router.get('/:id', async (req, res) => {
  try {
    const audit = await getAuditWithControls(req.params.id);
    if (!audit) return res.status(404).json({ error: 'Auditoría no encontrada' });
    res.json(audit);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo auditoría' });
  }
});

// POST /api/audits
router.post('/', requireRole('admin', 'auditor'), async (req, res) => {
  const { id, companyName, scope, status, auditor, createdAt, dueDate, completedAt, controls = [] } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO audits (id, company_name, scope, status, auditor, created_at, due_date, completed_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, companyName, scope, status, auditor, createdAt || new Date(), dueDate || null, completedAt || null]
    );

    for (const c of controls) {
      await client.query(
        `INSERT INTO audit_controls (audit_id, control_id, status, observations, evaluated_at)
         VALUES ($1,$2,$3,$4,$5)`,
        [id, c.controlId, c.status, c.observations || '', c.evaluatedAt || null]
      );
    }

    await client.query('COMMIT');
    const created = await getAuditWithControls(id);
    res.status(201).json(created);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error creando auditoría' });
  } finally {
    client.release();
  }
});

// PUT /api/audits/:id
router.put('/:id', requireRole('admin', 'auditor'), async (req, res) => {
  const { companyName, scope, status, auditor, dueDate, completedAt, controls } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `UPDATE audits SET company_name=$1, scope=$2, status=$3, auditor=$4, due_date=$5, completed_at=$6 WHERE id=$7`,
      [companyName, scope, status, auditor, dueDate || null, completedAt || null, req.params.id]
    );

    if (controls) {
      await client.query('DELETE FROM audit_controls WHERE audit_id = $1', [req.params.id]);
      const evaluatedControls = controls.filter(c => c.status !== 'not-evaluated');
      for (const c of evaluatedControls) {
        await client.query(
          `INSERT INTO audit_controls (audit_id, control_id, status, observations, evaluated_at)
           VALUES ($1,$2,$3,$4,$5)`,
          [req.params.id, c.controlId, c.status, c.observations || '', c.evaluatedAt || null]
        );
      }
    }

    await client.query('COMMIT');
    const updated = await getAuditWithControls(req.params.id);
    res.json(updated);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error actualizando auditoría' });
  } finally {
    client.release();
  }
});

// DELETE /api/audits/:id
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM audits WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando auditoría' });
  }
});

export default router;
