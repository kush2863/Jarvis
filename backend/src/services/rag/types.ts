// ============================================================================
// RAG Types
// ============================================================================

export type SourceType = 'calendar' | 'task' | 'document' | 'conversation';

export interface EmbeddingRecord {
  id: string;
  sourceType: SourceType;
  sourceId: string;
  content: string;
  embedding: number[];
  priority?: string;
  dateStart?: Date;
  dateEnd?: Date;
  isImportant?: boolean;
  project?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmbeddingUpsert {
  userId: string;
  sourceType: SourceType;
  sourceId: string;
  content: string;
  embedding: number[];
  priority?: string;
  dateStart?: Date;
  dateEnd?: Date;
  isImportant?: boolean;
  project?: string;
  metadata?: Record<string, unknown>;
}

export interface RAGQueryOptions {
  query: string;
  userId?: string;
  sourceTypes?: SourceType[];
  priority?: string[];
  dateRange?: {
    from?: Date;
    to?: Date;
  };
  isImportant?: boolean;
  topK?: number;
  threshold?: number;
}

export interface RetrievedContext {
  id: string;
  sourceType: SourceType;
  sourceId: string;
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export interface SearchFilters {
  userId?: string;
  sourceTypes?: SourceType[];
  priority?: string[];
  dateFrom?: Date;
  dateTo?: Date;
  isImportant?: boolean;
}
