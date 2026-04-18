import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

// GET /api/users — listar todos los usuarios
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         id,
         name,
         email,
         role,
         company_name  AS "company",
         status,
         last_login    AS "lastLogin",
         created_at    AS "createdAt"
       FROM users
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /users error:', err.message);
    res.status(500).json({ error: 'Error obteniendo usuarios' });
  }
});

// POST /api/users — crear usuario (solo admin)
router.post('/', requireRole('admin'), async (req, res) => {
  const { id, name, email, role, company } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ error: 'name, email y role son obligatorios' });
  }
  try {
    const newId = id || crypto.randomUUID();
    const { password: rawPassword } = req.body;
    const hashedPassword = await bcrypt.hash(rawPassword || 'password123', 10);
    const { rows } = await pool.query(
      `INSERT INTO users (id, name, email, password, role, company_name, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'active')
       RETURNING
         id, name, email, role,
         company_name AS "company",
         status,
         last_login   AS "lastLogin",
         created_at   AS "createdAt"`,
      [newId, name, email, hashedPassword, role, company || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /users error:', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
    }
    res.status(500).json({ error: 'Error creando usuario' });
  }
});

// PUT /api/users/:id — editar usuario (solo admin)
router.put('/:id', requireRole('admin'), async (req, res) => {
  const { name, email, role, company, status, password: rawPassword } = req.body;
  try {
    if (rawPassword && rawPassword.trim()) {
      // Update with new password
      const hashedPassword = await bcrypt.hash(rawPassword.trim(), 10);
      await pool.query(
        `UPDATE users SET name=$1, email=$2, role=$3, company_name=$4, status=$5, password=$6 WHERE id=$7`,
        [name, email, role, company || null, status || 'active', hashedPassword, req.params.id]
      );
    } else {
      // Update without touching password
      await pool.query(
        `UPDATE users SET name=$1, email=$2, role=$3, company_name=$4, status=$5 WHERE id=$6`,
        [name, email, role, company || null, status || 'active', req.params.id]
      );
    }
    const { rowCount } = await pool.query('SELECT 1 FROM users WHERE id=$1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ success: true });
  } catch (err) {
    console.error('PUT /users/:id error:', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
    }
    res.status(500).json({ error: 'Error actualizando usuario' });
  }
});

// DELETE /api/users/:id — eliminar usuario (solo admin)
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /users/:id error:', err.message);
    res.status(500).json({ error: 'Error eliminando usuario' });
  }
});

export default router;
