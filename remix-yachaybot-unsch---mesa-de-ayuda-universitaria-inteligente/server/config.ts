import dotenv from 'dotenv';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
dotenv.config();
const root = process.cwd();
const mode = process.env.INSTALLATION_MODE || 'INSTITUTIONAL';
if (!['INSTITUTIONAL', 'ISOLATED_TEST'].includes(mode)) throw new Error('INSTALLATION_MODE inválido');
const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.join(root, '.data/originals'));
const skipSourceBootstrap=process.env.ACCEPTANCE_SKIP_BOOTSTRAP==='1';
if(skipSourceBootstrap&&(process.env.NODE_ENV!=='test'||!process.env.DATABASE_URL?.match(/\/yachay_test_[a-z0-9_]+(?:\?|$)/i)||!uploadDir.includes('yachay_test_')))throw new Error('Omitir bootstrap solo se permite en aceptación con base y almacén aislados.');
if (mode === 'ISOLATED_TEST' && (process.env.NODE_ENV !== 'test' ||
    !process.env.DATABASE_URL?.match(/\/yachay_test_[a-z0-9_]+(?:\?|$)/i) ||
    !uploadDir.includes('yachay_test_'))) throw new Error('TEST exige base y almacenamiento exclusivos y NODE_ENV=test');
export const config = {
  port: Number(process.env.PORT || 3000),
  geminiApiKey: '', // CR-002: budget S/ 0; hosted model calls disabled.
  automaticValidation: process.env.AUTOMATIC_VALIDATION!=='0' && (process.env.AUTOMATIC_VALIDATION==='1'||process.env.NODE_ENV!=='test'),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
  embeddingIdentity: 'local:multilingual-e5-base',
  databaseUrl: process.env.DATABASE_URL || '',
  sessionSecret: process.env.SESSION_SECRET || '',
  demoMode: false,
  installationMode: mode,
  corpusKind: mode === 'INSTITUTIONAL' ? 'OFFICIAL' : 'TEST',
  uploadDir,
  skipSourceBootstrap,
  manifestPath: path.resolve(process.env.SOURCE_MANIFEST || '../specs/001-consultar-con-fuentes/source-inventory.json'),
  officialSourcesDir: path.resolve(process.env.OFFICIAL_SOURCES_DIR || '../docs/fuentes-oficiales-unsch'),
  maxUploadMb: 64,
  pdfToPpm: process.env.PDFTOPPM_PATH || 'pdftoppm',
  tesseract: process.env.TESSERACT_PATH || 'tesseract',
  isProduction: process.env.NODE_ENV === 'production',
};
export function capabilities() {
  const ocr = spawnSync(config.tesseract, ['--list-langs'], { encoding: 'utf8', timeout: 3000, windowsHide: true });
  const poppler=spawnSync(config.pdfToPpm,['-v'],{encoding:'utf8',timeout:3000,windowsHide:true});
  return { poppler:poppler.status===0, ocr: ocr.status === 0 && /\bspa\b/.test(ocr.stdout || ''), ocrImplemented: true };
}

