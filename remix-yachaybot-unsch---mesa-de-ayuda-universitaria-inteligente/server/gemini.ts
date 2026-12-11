import { GoogleGenAI, Type } from '@google/genai';
import { config } from './config.js';
import { z } from 'zod';

let aiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!config.geminiApiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: config.geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export function isGeminiConfigured(): boolean {
  return Boolean(config.geminiApiKey && config.geminiApiKey.trim() !== '');
}

// Zod Schema for Structured RAG Output
export const RagAnswerSchema = z.object({
  answer: z.string(),
  category: z.string(),
  supportLevel: z.enum(['HIGH', 'MEDIUM', 'INSUFFICIENT']),
  usedSourceIds: z.array(z.string()),
  followUpQuestions: z.array(z.string()),
  suggestCreateTicket: z.boolean(),
});

export type RagAnswer = z.infer<typeof RagAnswerSchema>;

export interface ContextChunkItem {
  sourceId: string;
  documentTitle: string;
  version: string;
  category: string;
  pageStart: number;
  pageEnd: number;
  sectionTitle?: string;
  content: string;
}

/** @deprecated Use composeAnswer: every claim requires an exact retrieved passage. */
export async function generateRagAnswer(_prompt:string,_context:ContextChunkItem[],_history:any[]=[]):Promise<RagAnswer>{throw new Error('Use la generación por afirmación validada en rag/answer.');}
/** No silent pseudo-embedding fallback when a provider fails. */
export async function getEmbedding(text:string):Promise<number[]>{const {embed}=await import('./rag/embeddings.js');return embed(text);}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;
  return dot / denominator;
}
