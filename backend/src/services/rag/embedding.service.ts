import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';

// ============================================================================
// Embedding Service - OpenAI text-embedding-3-small
// ============================================================================

const EMBEDDING_MODEL = 'text-embedding-3-small';
const EMBEDDING_DIMENSIONS = 1536;

class EmbeddingService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
    });
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      logger.debug('Generating embedding', { textLength: text.length });

      const response = await this.client.embeddings.create({
        model: EMBEDDING_MODEL,
        input: text.trim(),
        dimensions: EMBEDDING_DIMENSIONS,
      });

      const embedding = response.data[0].embedding;
      logger.debug('Embedding generated', { dimensions: embedding.length });

      return embedding;
    } catch (error) {
      logger.error('Embedding generation failed', { error });
      throw ApiError.internal('Failed to generate embedding');
    }
  }

  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) {
      return [];
    }

    try {
      logger.debug('Generating batch embeddings', { count: texts.length });

      const response = await this.client.embeddings.create({
        model: EMBEDDING_MODEL,
        input: texts.map((t) => t.trim()),
        dimensions: EMBEDDING_DIMENSIONS,
      });

      const embeddings = response.data
        .sort((a, b) => a.index - b.index)
        .map((d) => d.embedding);

      logger.debug('Batch embeddings generated', { count: embeddings.length });

      return embeddings;
    } catch (error) {
      logger.error('Batch embedding generation failed', { error });
      throw ApiError.internal('Failed to generate batch embeddings');
    }
  }
}

export const embeddingService = new EmbeddingService();
