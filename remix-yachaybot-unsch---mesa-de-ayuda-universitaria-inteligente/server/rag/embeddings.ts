import { config } from '../config.js';
import { getGeminiClient } from '../gemini.js';
let extractor: Promise<any> | null = null;
export async function embed(text: string, kind: 'query' | 'passage' = 'passage'): Promise<number[]> {
  const ai = getGeminiClient();
  if (ai) {
    const result = await ai.models.embedContent({model: config.geminiEmbeddingModel, contents: text, config: {outputDimensionality:768}});
    const values = result.embeddings?.[0]?.values;
    if (!values || values.length !== 768) throw new Error('El proveedor devolvió dimensiones incompatibles');
    return values;
  }
  if (!extractor) extractor = (async () => {
    const { pipeline, env } = await import('@huggingface/transformers');
    env.cacheDir = '.cache/models';
    return (pipeline as any)('feature-extraction', 'Xenova/multilingual-e5-base', { dtype:'q8', device:'cpu' });
  })().catch(error => { extractor = null; throw error; });
  const result = await (await extractor)(kind + ': ' + text, { pooling: 'mean', normalize: true });
  const values = Array.from(result.data) as number[];
  if (values.length !== 768) throw new Error('El modelo local devolvió dimensiones incompatibles');
  return values;
}

