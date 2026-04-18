import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

const router = Router();
router.use(authMiddleware);

// GET /api/users
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role,
              COALESCE(company, company_name) AS company,
              status,
              last_login  AS "lastLogin",
              created_at  AS "createdAt"
       FROM users ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo usuarios' });
  }
});

// POST /api/users
router.post('/', requireRole('admin'), async (req, res) => {
  const { id, name, email, role, company } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ error: 'name, email y role son obligatorios' });
  }
  try {
    // Default password = nombre de la empresa o "password123"
    const defaultPassword = await bcrypt.hash(company || 'password123', 10);
    const { rows } = await pool.query(
      `INSERT INTO users (id, name, email, password, role, company, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'active')
       RETURNING id, name, email, role, company, status,
                 last_login AS "lastLogin", created_at AS "createdAt"`,
      [id || crypto.randomUUID(), name, email, defaultPassword, role, company || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
    }
    res.status(500).json({ error: 'Error creando usuario' });
  }
});

// PUT /api/users/:id
router.put('/:id', requireRole('admin'), async (req, res) => {
  const { name, email, role, company, status } = req.body;
  try {
    const { rowCount } = await pool.query(
      `UPDATE users SET name=$1, email=$2, role=$3, company=$4, status=$5 WHERE id=$6`,
      [name, email, role, company || null, status || 'active', req.params.id]
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
    }
    res.status(500).json({ error: 'Error actualizando usuario' });
  }
});

// DELETE /api/users/:id
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando usuario' });
  }
});

export default router;
