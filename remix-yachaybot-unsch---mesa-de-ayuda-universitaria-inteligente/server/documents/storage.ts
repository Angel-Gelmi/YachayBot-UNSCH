import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { config } from '../config.js';
import { ensure, DomainError } from './errors.js';

export async function fingerprint(file: string) {
  const hash = crypto.createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}
export async function inspectPdf(file: string) {
  const size = (await fs.stat(file)).size;
  ensure(size > 0 && size <= 67108864, 'FILE_SIZE', 'El archivo debe medir entre 1 byte y 64 MiB.', size > 67108864 ? 413 : 422);
  const bytes = await fs.readFile(file);
  ensure(bytes.subarray(0,5).toString() === '%PDF-', 'INVALID_PDF', 'El archivo no tiene cabecera PDF válida.');
  let task: any;
  try {
    task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true });
    const doc = await task.promise;
    return { byteLength: size, physicalPageCount: doc.numPages, sha256: await fingerprint(file) };
  } catch { throw new DomainError('INVALID_PDF','PDF ilegible, protegido o estructura inválida.',422); }
  finally { await task?.destroy(); }
}
export async function saveOriginal(file: string, hash: string) {
  await fs.mkdir(config.uploadDir, { recursive: true });
  const destination = path.join(config.uploadDir, hash + '.pdf');
  try {
    await fs.access(destination);
    ensure(await fingerprint(destination) === hash, 'STORAGE_CORRUPT', 'La copia almacenada no coincide con su huella.', 503);
    return destination;
  } catch (e: any) { if (e.code !== 'ENOENT') throw e; }
  const temp = path.join(config.uploadDir, '.' + crypto.randomUUID() + '.tmp');
  await fs.copyFile(file, temp);
  const handle = await fs.open(temp, 'r+');
  try { await handle.sync(); } finally { await handle.close(); }
  ensure(await fingerprint(temp) === hash, 'STORAGE_CORRUPT', 'La transferencia no coincide con su huella.', 503);
  await fs.rename(temp, destination);
  return destination;
}
export async function originalIntact(blob: { storageKey: string; byteLength: number; sha256: string }) {
  try { return (await fs.stat(blob.storageKey)).size === blob.byteLength && await fingerprint(blob.storageKey) === blob.sha256; }
  catch { return false; }
}


/** Reconcile on startup, retaining orphan bytes for recovery; never delete referenced data. */
export async function reconcileStorage(){
 const {prisma}=await import('../db/prisma.js');await fs.mkdir(config.uploadDir,{recursive:true});
 const blobs=await prisma.originalBlob.findMany();let missing=0;
 for(const blob of blobs){const ok=await originalIntact(blob);await prisma.originalBlob.update({where:{id:blob.id},data:{integrityStatus:ok?'OK':'STORAGE_MISSING'}});if(!ok)missing++;}
 await prisma.uploadItem.updateMany({where:{status:'UPLOADING',updatedAt:{lt:new Date(Date.now()-120000)}},data:{status:'INTERRUPTED',errorCode:'TRANSFER_INTERRUPTED',errorDetail:'La transferencia anterior se interrumpió. Seleccione el mismo archivo para reintentar.'}});
 const known=new Set(blobs.map(b=>path.basename(b.storageKey)));const orphanFiles=(await fs.readdir(config.uploadDir)).filter(f=>f.endsWith('.pdf')&&!known.has(f));
 return {checked:blobs.length,missing,orphansRetained:orphanFiles.length};
}
