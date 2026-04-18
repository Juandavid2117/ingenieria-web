import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Carpeta donde se guardan los archivos subidos
const UPLOADS_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

const router = Router();
router.use(authMiddleware);

function mapRow(e) {
  return {
    id: e.id,
    name: e.name,
    controlId: e.control_id,
    controlTitle: e.control_title,
    company: e.company,
    uploadedAt: e.uploaded_at,
    uploadedBy: e.uploaded_by,
    fileSize: e.file_size,
    fileType: e.file_type,
    storedFilename: e.stored_filename,
  };
}

// GET /api/evidences
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM evidences ORDER BY uploaded_at DESC');
    res.json(result.rows.map(mapRow));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error obteniendo evidencias' });
  }
});

// POST /api/evidences — multipart/form-data con campo "file"
router.post('/', upload.single('file'), async (req, res) => {
  const { id, name, controlId, controlTitle, company, uploadedBy, fileSize, fileType } = req.body;

  if (!req.file) {
    return res.status(400).json({ error: 'No se recibió ningún archivo' });
  }

  const storedFilename = req.file.filename;

  try {
    const result = await pool.query(
      `INSERT INTO evidences (id, name, control_id, control_title, company, uploaded_by, file_size, file_type, stored_filename)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [id, name, controlId, controlTitle, company, uploadedBy, fileSize, fileType, storedFilename]
    );
    res.status(201).json(mapRow(result.rows[0]));
  } catch (err) {
    fs.unlink(path.join(UPLOADS_DIR, storedFilename), () => {});
    console.error(err);
    res.status(500).json({ error: 'Error creando evidencia' });
  }
});

// GET /api/evidences/:id/file — preview o descarga
router.get('/:id/file', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM evidences WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Evidencia no encontrada' });

    const ev = result.rows[0];
    if (!ev.stored_filename) return res.status(404).json({ error: 'Archivo no disponible' });

    const filePath = path.join(UPLOADS_DIR, ev.stored_filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Archivo no encontrado en disco' });

    const download = req.query.download === '1';
    const disposition = download ? 'attachment' : 'inline';
    res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(ev.name)}"`);
    res.sendFile(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error sirviendo archivo' });
  }
});

// DELETE /api/evidences/:id
router.delete('/:id', requireRole('admin', 'auditor'), async (req, res) => {
  try {
    const result = await pool.query('SELECT stored_filename FROM evidences WHERE id = $1', [req.params.id]);
    if (result.rows.length && result.rows[0].stored_filename) {
      const filePath = path.join(UPLOADS_DIR, result.rows[0].stored_filename);
      fs.unlink(filePath, () => {});
    }
    await pool.query('DELETE FROM evidences WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error eliminando evidencia' });
  }
});

export default router;
