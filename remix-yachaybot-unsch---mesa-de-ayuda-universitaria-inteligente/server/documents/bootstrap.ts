import {provenanceStatusSchema} from '../validation/schemas.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { createBatch, receiveFile } from './receive.js';
import { inspectPdf, originalIntact } from './storage.js';
import { ensure } from './errors.js';
const titles: Record<string,string> = {
 'unsch-fut-bachiller': 'FUT de bachiller', 'unsch-fut-titulo': 'FUT de título profesional',
 'unsch-tupa-2026': 'TUPA 2026', 'unsch-estatuto-reformado': 'Estatuto reformado',
 'unsch-calendario-presencial-2026-ii': 'Calendario presencial reajustado 2026-II'
};
export async function inventory() {
  const manifest = JSON.parse(await fs.readFile(config.manifestPath, 'utf8'));
  ensure(manifest.entries?.length === 5, 'MANIFEST_INVALID', 'El inventario debe contener cinco entradas.');
  ensure(new Set(manifest.entries.map((e: any) => e.sha256)).size === 5, 'MANIFEST_INVALID', 'Huellas repetidas en inventario.');
  for (const e of manifest.entries) ensure(provenanceStatusSchema.parse(e.provenanceStatus) === 'PENDING', 'MANIFEST_INVALID', 'Estado inicial esperado: PENDING.');
  return manifest.entries as any[];
}
export async function verifySources(stored = false) {
  const results = [];
  for (const e of await inventory()) {
    try {
      const actual = await inspectPdf(path.join(config.officialSourcesDir, path.basename(e.path)));
      ensure(actual.sha256 === e.sha256 && actual.byteLength === e.byteLength && actual.physicalPageCount === e.physicalPageCount, 'SOURCE_MISMATCH', 'Archivo distinto al inventario.');
      if (stored) {
        const versions = await prisma.documentVersion.findMany({ where: { document: { stableKey: e.stableKey }, originalBlob: { sha256: e.sha256 } }, include: { originalBlob: true } });
        ensure(versions.length === 1 && await originalIntact(versions[0].originalBlob!), 'STORED_MISMATCH', 'Debe existir una sola versión y su original íntegro.');
        ensure(await prisma.originalBlob.count({ where: { sha256: e.sha256 } }) === 1, 'BLOB_DUPLICATE', 'Original duplicado.');
        results.push({ stableKey: e.stableKey, ok: true, versionId: versions[0].id, sha256: e.sha256, stored: true });
      } else results.push({ stableKey: e.stableKey, ok: true, ...actual });
    } catch (error: any) { results.push({ stableKey: e.stableKey, ok: false, error: error.message }); }
  }
  return results;
}
export async function bootstrapSources() {
  ensure(config.corpusKind === 'OFFICIAL', 'CORPUS_FORBIDDEN', 'El inventario oficial solo se importa en INSTITUTIONAL.');
  const results = [];
  for (const e of await inventory()) {
    try {
      const file = path.join(config.officialSourcesDir, path.basename(e.path));
      const actual = await inspectPdf(file);
      ensure(actual.sha256 === e.sha256 && actual.byteLength === e.byteLength && actual.physicalPageCount === e.physicalPageCount, 'SOURCE_MISMATCH', 'El original no coincide con el inventario.');
      const existing = await prisma.sourceImport.findUnique({ where: { manifestKey_expectedHash: { manifestKey: e.stableKey, expectedHash: e.sha256 } }, include: { version: { include: { originalBlob: true } } } });
      if (existing?.version?.originalBlob && await originalIntact(existing.version.originalBlob)) {
        results.push({ stableKey: e.stableKey, ok: true, versionId: existing.version.id, reused: true }); continue;
      }
      const batch = await createBatch('SYSTEM_BOOTSTRAP', [{
        fileName: path.basename(e.path), byteLength: e.byteLength, title: titles[e.stableKey], stableKey: e.stableKey,
        sourceUrl: e.sourceUrl, scope: e.scopeHint, issuer: 'Universidad Nacional de San Cristóbal de Huamanga',
        versionLabel: e.versionLabelProposal, category: e.stableKey.includes('fut') ? 'FORM' : e.stableKey.includes('calendario') ? 'CALENDAR' : 'REGULATION'
      }]);
      const result = await receiveFile(batch.items[0].id, file, 'SYSTEM_BOOTSTRAP');
      if(result.duplicate){const v=await prisma.documentVersion.findUniqueOrThrow({where:{id:result.versionId},include:{document:true}});if(!v.document.stableKey)await prisma.document.update({where:{id:v.documentId},data:{stableKey:e.stableKey}});}
      await prisma.sourceImport.upsert({ where: { manifestKey_expectedHash: { manifestKey: e.stableKey, expectedHash: e.sha256 } },
        create: { manifestKey: e.stableKey, expectedHash: e.sha256, versionId: result.versionId, status: 'RECEIVED' },
        update: { versionId: result.versionId, status: 'RECEIVED', error: null } });
      results.push({ stableKey: e.stableKey, ok: true, ...result });
    } catch (error: any) {
      await prisma.sourceImport.upsert({ where: { manifestKey_expectedHash: { manifestKey: e.stableKey, expectedHash: e.sha256 } },
        create: { manifestKey: e.stableKey, expectedHash: e.sha256, status: 'ERROR', error: error.message },
        update: { status: 'ERROR', error: error.message } });
      results.push({ stableKey: e.stableKey, ok: false, error: error.message });
    }
  }
  return results;
}

