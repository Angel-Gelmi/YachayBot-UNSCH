import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { PDFParse } from 'pdf-parse';
import { prisma } from '../db/prisma.js';
import { getEmbedding } from '../gemini.js';
import { ragRepository } from './repository.js';
import { config } from '../config.js';

export interface ProcessPdfResult {
  versionId: string;
  pageCount: number;
  chunkCount: number;
  totalCharacters: number;
  checksum: string;
}

/**
 * Validates whether a file buffer represents a genuine PDF.
 */
export function validatePdfBuffer(buffer: Buffer): { valid: boolean; error?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: 'El archivo está vacío.' };
  }

  if (buffer.length > (config.maxUploadMb || 25) * 1024 * 1024) {
    return {
      valid: false,
      error: `El archivo excede el tamaño máximo permitido (${config.maxUploadMb || 25}MB).`,
    };
  }

  // Check magic bytes: %PDF-
  const header = buffer.subarray(0, 5).toString('ascii');
  if (!header.startsWith('%PDF-')) {
    return {
      valid: false,
      error: 'El archivo no tiene una estructura PDF válida (cabecera corrupta o formato incompatible).',
    };
  }

  return { valid: true };
}

/**
 * Performs real text extraction, deterministic chunking with overlap,
 * embedding computation with Gemini (768-dim), and persistence in PostgreSQL.
 */
export async function processAndIngestPdf(
  versionId: string,
  buffer: Buffer,
  originalFilename: string
): Promise<ProcessPdfResult> {
  const version = await prisma.documentVersion.findUnique({
    where: { id: versionId },
    include: { document: true },
  });

  if (!version) {
    throw new Error(`Versión de documento ${versionId} no encontrada.`);
  }

  // Update status to PROCESSING
  await prisma.documentVersion.update({
    where: { id: versionId },
    data: { processingStatus: 'PROCESSING', processingError: null },
  });

  const uploadDir = path.resolve(process.cwd(), config.uploadDir || './uploads', 'documents');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Calculate SHA256 checksum
  const checksum = crypto.createHash('sha256').update(buffer).digest('hex');

  // Save file to disk
  const safeFileName = `${version.id}_${path.basename(originalFilename).replace(/[^\w.-]/g, '_')}`;
  const diskPath = path.join(uploadDir, safeFileName);
  fs.writeFileSync(diskPath, buffer);
  const relativePath = path.join('uploads', 'documents', safeFileName);

  try {
    // Extract text per page using pdf-parse
    const parser = new PDFParse(new Uint8Array(buffer));
    const info = await parser.getInfo().catch(() => ({}));
    const textData = await parser.getText();
    await parser.destroy().catch(() => {});

    const pages = textData.pages || [];
    const totalPages = pages.length > 0 ? pages.length : (textData.total || 1);

    let fullExtractedText = '';
    const extractedPages: { pageNumber: number; text: string }[] = [];

    for (let i = 0; i < pages.length; i++) {
      const pageText = (pages[i]?.text || '').trim();
      extractedPages.push({ pageNumber: i + 1, text: pageText });
      fullExtractedText += pageText + ' ';
    }

    // Check if PDF is scanned or empty of extractable text
    if (fullExtractedText.trim().length < 50) {
      const errorMsg =
        'El archivo PDF no contiene texto digital extraíble (documento escaneado como imagen o protegido). Se requiere un documento con capa de texto OCR para generar la base de conocimiento.';
      await prisma.documentVersion.update({
        where: { id: versionId },
        data: {
          processingStatus: 'ERROR',
          processingError: errorMsg,
          filePath: relativePath,
          fileSize: buffer.length,
          pageCount: totalPages,
        },
      });
      throw new Error(errorMsg);
    }

    // Deterministic chunking with overlap (target: 850 chars, overlap: 150 chars)
    const CHUNK_SIZE = 850;
    const OVERLAP = 150;
    const chunksToStore: Array<{
      documentVersionId: string;
      chunkIndex: number;
      content: string;
      pageStart: number;
      pageEnd: number;
      sectionTitle?: string;
      tokenCount: number;
    }> = [];

    // Delete any old chunks for this version
    await prisma.documentChunk.deleteMany({
      where: { documentVersionId: versionId },
    });

    let globalChunkIdx = 1;

    for (const page of extractedPages) {
      if (!page.text || page.text.length < 20) continue;

      let start = 0;
      while (start < page.text.length) {
        let end = start + CHUNK_SIZE;
        if (end < page.text.length) {
          // Break cleanly at sentence or newline
          const lastPeriod = page.text.lastIndexOf('.', end);
          const lastNewline = page.text.lastIndexOf('\n', end);
          const naturalBreak = Math.max(lastPeriod, lastNewline);
          if (naturalBreak > start + CHUNK_SIZE * 0.6) {
            end = naturalBreak + 1;
          }
        } else {
          end = page.text.length;
        }

        const chunkContent = page.text.slice(start, end).trim();

        if (chunkContent.length > 30) {
          // Detect article / chapter header in chunk
          const matchHeader = chunkContent.match(/(?:Artículo|Art\.|Capítulo|Título)\s+[0-9IVXLCDM]+/i);
          const sectionTitle = matchHeader ? matchHeader[0] : `Página ${page.pageNumber}`;

          chunksToStore.push({
            documentVersionId: versionId,
            chunkIndex: globalChunkIdx++,
            content: chunkContent,
            pageStart: page.pageNumber,
            pageEnd: page.pageNumber,
            sectionTitle,
            tokenCount: Math.ceil(chunkContent.length / 4),
          });
        }

        if (end >= page.text.length) break;
        start = end - OVERLAP;
      }
    }

    // Persist chunks with embeddings in PostgreSQL
    await ragRepository.storeDocumentChunks(chunksToStore);

    // Update document version to PROCESSED
    await prisma.documentVersion.update({
      where: { id: versionId },
      data: {
        processingStatus: 'PROCESSED',
        processingError: null,
        processedAt: new Date(),
        pageCount: totalPages,
        filePath: relativePath,
        fileSize: buffer.length,
      },
    });

    return {
      versionId,
      pageCount: totalPages,
      chunkCount: chunksToStore.length,
      totalCharacters: fullExtractedText.length,
      checksum,
    };
  } catch (err: any) {
    console.error(`[PDF Ingestion Error for ${versionId}]:`, err);
    await prisma.documentVersion.update({
      where: { id: versionId },
      data: {
        processingStatus: 'ERROR',
        processingError: err.message || 'Error durante la extracción o generación de vectores',
        filePath: relativePath,
        fileSize: buffer.length,
      },
    });
    throw err;
  }
}
