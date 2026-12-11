import './server/network-audit.js';
import {reconcileStorage} from './server/documents/storage.js';
import { bootstrapSources } from './server/documents/bootstrap.js';
import { startWorker } from './server/jobs/worker.js';
import {queueAutomatic} from './server/documents/automatic.js';
import { capabilities } from './server/config.js';
import express from 'express';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes.js';
import { authMiddleware, verifyOrigin } from './server/auth/middleware.js';
import { initDatabase, prisma } from './server/db/prisma.js';
import { config } from './server/config.js';

async function startServer() {
  const app = express();
  const PORT = config.port || 3000;

  // Initialize PostgreSQL database and ensure pgvector and schemas are ready
  try {
    await initDatabase();
  } catch (dbErr) {
    throw dbErr;
  }

  // CR-003: office notifications are historical; no new helpdesk dispatches.
  await reconcileStorage();
  const catalogue = config.corpusKind==='OFFICIAL'&&!config.skipSourceBootstrap?await bootstrapSources():[];
  await queueAutomatic();startWorker();

  // Ensure uploads directory exists
  const uploadDir = path.resolve(process.cwd(), config.uploadDir || './uploads', 'documents');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Trust proxy for rate limiter and IP forwarding behind Cloud Run / Nginx
  app.set('trust proxy', 1);

  // 1. Helmet Security Hardening (iframe-compatible for AI Studio preview)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: false, // Allows iframe embedding in AI Studio workspace preview
    })
  );

  // 2. Rate Limiting
  // General API Rate Limiter
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 600, // 600 requests per 15 min
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Demasiadas solicitudes al servidor. Por favor intenta más tarde.',
      },
    },
  });

  // Strict Auth Rate Limiter
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30, // 30 login / recovery attempts per 15 min
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'AUTH_RATE_LIMIT',
        message: 'Demasiados intentos de autenticación. Por seguridad espera unos minutos.',
      },
    },
  });

  // Chat/RAG Rate Limiter
  const chatLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 60, // 60 questions per minute
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'CHAT_RATE_LIMIT',
        message: 'Has alcanzado el límite de consultas por minuto con YachayBot. Espera un momento.',
      },
    },
  });

  // Apply rate limits
  app.use('/api', generalLimiter);
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/forgot-password', authLimiter);
  app.use('/api/auth/reset-password', authLimiter);
  app.use('/api/chat', chatLimiter);

  // Body parsers
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // Static serving for uploaded documents (protected/public assets)
  // Originals are served only through authorized version endpoints.

  // Session & Authentication middleware
  app.use(authMiddleware as express.RequestHandler);
  app.use(verifyOrigin);

  // Health check endpoint
  app.get('/api/health', async (req, res) => {
    let databaseAvailable=false,storageAvailable=false;
    try{await prisma.$queryRawUnsafe('SELECT 1');databaseAvailable=true;}catch{}
    try{await fs.promises.access(config.uploadDir,fs.constants.R_OK|fs.constants.W_OK);storageAvailable=true;}catch{}
    res.status(databaseAvailable&&storageAvailable?200:503).json({
      databaseAvailable,storageAvailable,
      status: 'ok',
      liveness: true,
      catalogue: catalogue.map(({stableKey,ok})=>({stableKey,ok})),
      corpusKind: config.corpusKind,
      capabilities: capabilities(),
      service: 'YachayBot UNSCH - Mesa de Ayuda Universitaria Inteligente',
      timestamp: new Date().toISOString(),
      database: 'PostgreSQL (pgvector active)',
      demoMode: config.demoMode,
      geminiConfigured: Boolean(config.geminiApiKey),
    });
  });

  // Mount API Router BEFORE Vite middleware
  app.use('/api', apiRouter);

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[YachayBot UNSCH] Servidor iniciado en http://127.0.0.1:${PORT}`);
    console.log(`[Base de Datos]: PostgreSQL con pgvector`);
    console.log(`[Modo Demo]: ${config.demoMode ? 'Activado' : 'Desactivado'}`);
    console.log(`[Gemini API]: ${config.geminiApiKey ? 'Configurado' : 'Embeddings locales reales / generación extractiva'}`);
  });
}

startServer().catch((err) => {
  console.error('[Error fatal al iniciar servidor]:', err);
  process.exit(1);
});
