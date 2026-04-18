import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './db/pool.js';
import authRoutes     from './routes/auth.js';
import auditsRoutes   from './routes/audits.js';
import evidencesRoutes from './routes/evidences.js';
import risksRoutes    from './routes/risks.js';
import usersRoutes    from './routes/users.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// ─── Rutas ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/audits',    auditsRoutes);
app.use('/api/evidences', evidencesRoutes);
app.use('/api/risks',     risksRoutes);
app.use('/api/users',     usersRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// ─── Inicio ───────────────────────────────────────────────────────────────────
await testConnection();
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
