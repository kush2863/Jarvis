import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';
import type {
  EmbeddingUpsert,
  RetrievedContext,
  SearchFilters,
  SourceType,
} from './types.js';

// ============================================================================
// Vector Store Service - Supabase pgvector
// ============================================================================

class VectorStoreService {
  private client: SupabaseClient;

  constructor() {
    this.client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  async search(
    embedding: number[],
    filters: SearchFilters = {},
    topK: number = env.RAG_TOP_K,
    threshold: number = env.RAG_THRESHOLD
  ): Promise<RetrievedContext[]> {
    try {
      logger.debug('Vector search started', { filters, topK, threshold });

      const { data, error } = await this.client.rpc('match_context', {
        query_embedding: embedding,
        p_user_id: filters.userId || null,
        p_source_types: filters.sourceTypes || null,
        p_priority: filters.priority || null,
        p_date_from: filters.dateFrom?.toISOString() || null,
        p_date_to: filters.dateTo?.toISOString() || null,
        p_is_important: filters.isImportant ?? null,
        match_threshold: threshold,
        match_count: topK,
      });

      if (error) {
        logger.error('Vector search failed', { error });
        throw ApiError.internal('Vector search failed');
      }

      const results: RetrievedContext[] = (data || []).map((row: {
        id: string;
        source_type: SourceType;
        source_id: string;
        content: string;
        metadata: Record<string, unknown>;
        similarity: number;
      }) => ({
        id: row.id,
        sourceType: row.source_type,
        sourceId: row.source_id,
        content: row.content,
        metadata: row.metadata || {},
        similarity: row.similarity,
      }));

      logger.debug('Vector search completed', { resultCount: results.length });
      return results;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('Vector search error', { error });
      throw ApiError.internal('Vector search failed');
    }
  }

  async upsert(record: EmbeddingUpsert): Promise<void> {
    try {
      logger.debug('Upserting embedding', {
        userId: record.userId,
        sourceType: record.sourceType,
        sourceId: record.sourceId,
      });

      const { error } = await this.client.from('embeddings').upsert(
        {
          user_id: record.userId,
          source_type: record.sourceType,
          source_id: record.sourceId,
          content: record.content,
          embedding: record.embedding,
          priority: record.priority || null,
          date_start: record.dateStart?.toISOString() || null,
          date_end: record.dateEnd?.toISOString() || null,
          is_important: record.isImportant || false,
          project: record.project || null,
          metadata: record.metadata || {},
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,source_type,source_id',
        }
      );

      if (error) {
        logger.error('Upsert failed', { error });
        throw ApiError.internal('Failed to upsert embedding');
      }

      logger.debug('Embedding upserted successfully');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('Upsert error', { error });
      throw ApiError.internal('Failed to upsert embedding');
    }
  }

  async upsertBatch(records: EmbeddingUpsert[]): Promise<void> {
    if (records.length === 0) return;

    try {
      logger.debug('Batch upserting embeddings', { count: records.length });

      const rows = records.map((record) => ({
        user_id: record.userId,
        source_type: record.sourceType,
        source_id: record.sourceId,
        content: record.content,
        embedding: record.embedding,
        priority: record.priority || null,
        date_start: record.dateStart?.toISOString() || null,
        date_end: record.dateEnd?.toISOString() || null,
        is_important: record.isImportant || false,
        project: record.project || null,
        metadata: record.metadata || {},
        updated_at: new Date().toISOString(),
      }));

      const { error } = await this.client.from('embeddings').upsert(rows, {
        onConflict: 'user_id,source_type,source_id',
      });

      if (error) {
        logger.error('Batch upsert failed', { error });
        throw ApiError.internal('Failed to batch upsert embeddings');
      }

      logger.debug('Batch upsert completed successfully');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('Batch upsert error', { error });
      throw ApiError.internal('Failed to batch upsert embeddings');
    }
  }

  async deleteBySource(userId: string, sourceType: SourceType, sourceId: string): Promise<void> {
    try {
      logger.debug('Deleting embedding', { userId, sourceType, sourceId });

      const { error } = await this.client
        .from('embeddings')
        .delete()
        .eq('user_id', userId)
        .eq('source_type', sourceType)
        .eq('source_id', sourceId);

      if (error) {
        logger.error('Delete failed', { error });
        throw ApiError.internal('Failed to delete embedding');
      }

      logger.debug('Embedding deleted successfully');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('Delete error', { error });
      throw ApiError.internal('Failed to delete embedding');
    }
  }

  async deleteBySourceType(userId: string, sourceType: SourceType): Promise<void> {
    try {
      logger.debug('Deleting all embeddings by source type', { userId, sourceType });

      const { error } = await this.client
        .from('embeddings')
        .delete()
        .eq('user_id', userId)
        .eq('source_type', sourceType);

      if (error) {
        logger.error('Delete by source type failed', { error });
        throw ApiError.internal('Failed to delete embeddings');
      }

      logger.debug('Embeddings deleted successfully');
    } catch (error) {
      if (error instanceof ApiError) throw error;
      logger.error('Delete by source type error', { error });
      throw ApiError.internal('Failed to delete embeddings');
    }
  }
}

export const vectorStoreService = new VectorStoreService();
