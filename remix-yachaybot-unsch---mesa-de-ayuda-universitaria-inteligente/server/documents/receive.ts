import {uploadMetadataSchema} from '../validation/schemas.js';
import crypto from 'node:crypto';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { ensure } from './errors.js';
import { inspectPdf, saveOriginal } from './storage.js';

export interface Metadata {
  action?: 'NEW_DOCUMENT' | 'NEW_VERSION'; documentId?: string; title: string; category?: string;
  issuer?: string; versionLabel?: string; sourceUrl?: string; scope?: string; effectiveFrom?: string;
  effectiveUntil?: string; validityBasis?: string; stableKey?: string;
}
export async function createBatch(actorId: string, items: any[]) {
  ensure(Array.isArray(items) && items.length > 0 && items.length <= 10, 'BATCH_SIZE', 'Seleccione de uno a diez archivos.');
  return prisma.uploadBatch.create({ data: { actorId, items: { create: items.map((i: any, index: number) => ({
    actorId, clientItemId: i.clientItemId || String(index), idempotencyKey: crypto.randomUUID(),
    fileName: String(i.fileName || 'documento.pdf').slice(0,255), expectedBytes: Number(i.byteLength || 0),
    requestedMetadata: i,
  })) } }, include: { items: {orderBy:{clientItemId:"asc"}} } });
}
export async function receiveFile(itemId: string, file: string, actorId: string, key?: string) {
  const item = await prisma.uploadItem.findUniqueOrThrow({ where: { id: itemId } });
  ensure(item.actorId === actorId, 'NOT_FOUND', 'Lote no encontrado.', 404);
  ensure(!key || key === item.idempotencyKey, 'IDEMPOTENCY_CONFLICT', 'Clave de recepción incorrecta.', 409);
  try {
    uploadMetadataSchema.parse(item.requestedMetadata);
    const pdf = await inspectPdf(file);
    const m = item.requestedMetadata as unknown as Metadata;
    const target = m.documentId || '';
    ensure(!item.requestFingerprint || item.requestFingerprint === pdf.sha256, 'IDEMPOTENCY_CONFLICT', 'La misma fila recibió bytes diferentes.', 409);
    const stored = await saveOriginal(file, pdf.sha256);
    return await prisma.$transaction(async tx => {
      await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))', itemId);
      const current=await tx.uploadItem.findUniqueOrThrow({where:{id:itemId}});
      ensure(!current.requestFingerprint||current.requestFingerprint===pdf.sha256,'IDEMPOTENCY_CONFLICT','La misma fila recibió bytes diferentes.',409);
      await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))', pdf.sha256);
      const duplicate = await tx.documentVersion.findFirst({ where: { originalBlob: { sha256: pdf.sha256 } }, include: { document: true } });
      if (duplicate) {
        ensure(!target || target === duplicate.documentId, 'DESTINATION_CONFLICT', 'El original pertenece a otro documento.', 409);
        await tx.uploadItem.update({ where: { id: itemId }, data: { status: 'DUPLICATE', versionId: duplicate.id, requestFingerprint: pdf.sha256, receivedAt: item.receivedAt || new Date(), errorCode: null, errorDetail: null } });
        return { itemId, versionId: duplicate.id, existingVersionId: duplicate.id, originalSaved: true, duplicate: true };
      }
      ensure(m.action !== 'NEW_VERSION' || target, 'TARGET_REQUIRED', 'Seleccione el documento que desea actualizar.');
      const document = target ? await tx.document.findUniqueOrThrow({ where: { id: target } }) : await tx.document.create({
        data: { title: m.title || item.fileName, category: (m.category || 'OTHER') as any, stableKey: m.stableKey, issuer: m.issuer || null, corpusKind: config.corpusKind }
      });
      ensure(document.corpusKind === config.corpusKind, 'CORPUS_FORBIDDEN', 'Documento fuera del corpus permitido.', 403);
      const blob = await tx.originalBlob.upsert({ where: { sha256: pdf.sha256 }, update: {}, create: { ...pdf, storageKey: stored } });
      const version = await tx.documentVersion.create({ data: {
        documentId: document.id, version: m.versionLabel || 'copia-' + pdf.sha256.slice(0,12), originalBlobId: blob.id,
        sourceUrl: m.sourceUrl || null, scope: m.scope || 'UNVERIFIED', validityBasis: m.validityBasis || null,
        effectiveFrom: m.effectiveFrom ? new Date(m.effectiveFrom) : null,
        effectiveUntil: m.effectiveUntil ? new Date(m.effectiveUntil) : null,
        filePath: stored, fileName: item.fileName, fileSize: pdf.byteLength, mimeType: 'application/pdf',
        pageCount: pdf.physicalPageCount, uploadedById: actorId, provenanceStatus: 'PENDING', publicationStatus: 'DRAFT',
      } });
      const currentPublication=await tx.documentPublication.findUnique({where:{documentId_scopeKey:{documentId:document.id,scopeKey:version.scope}}});
      const generation = await tx.indexGeneration.create({ data: { versionId: version.id, sequence: 1, basePublicationRevision:currentPublication?.revision||0, embeddingIdentity: config.embeddingIdentity, pagesTotal: pdf.physicalPageCount,
        pages: { create: Array.from({ length: pdf.physicalPageCount }, (_, n) => ({ physicalPage: n+1 })) },
        jobs: { create: {} }
      } });
      await tx.uploadItem.update({ where: { id: itemId }, data: { status: 'RECEIVED', versionId: version.id, receivedAt: new Date(), requestFingerprint: pdf.sha256, errorCode: null, errorDetail: null } });
      await tx.auditLog.create({ data: { userId: actorId === 'SYSTEM_BOOTSTRAP' ? null : actorId, action: 'PDF_RECEIVED', module: 'DOCUMENTS', entityId: version.id, metadata: { sha256: pdf.sha256, actorId } } });
      return { itemId, versionId: version.id, originalSaved: true, receivedAt: new Date(), preparationStatus: generation.status, duplicate: false };
    }, { timeout: 20000 });
  } catch (error: any) {
    if (!['RECEIVED','DUPLICATE'].includes(item.status)) await prisma.uploadItem.updateMany({ where: { id: itemId,status:{notIn:['RECEIVED','DUPLICATE']} }, data: { status: 'REJECTED', errorCode: error.code || 'INVALID_PDF', errorDetail: error.code==='ENOSPC'?'No hay espacio disponible para guardar el PDF. Libere espacio y reintente.':error.name==='ZodError'?'Metadatos del archivo inválidos. Corrija la fila y vuelva a enviarla.':error.message } });
    throw error;
  }
}

