-- Migration: Enable pgvector and create embeddings table
-- Run this in your Supabase SQL Editor

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- Unified embeddings table
CREATE TABLE IF NOT EXISTS embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type TEXT NOT NULL CHECK (source_type IN ('calendar', 'task', 'document', 'conversation')),
  source_id TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),

  -- Pre-filter columns (indexed)
  priority TEXT,
  date_start TIMESTAMPTZ,
  date_end TIMESTAMPTZ,
  is_important BOOLEAN DEFAULT FALSE,
  project TEXT,
  metadata JSONB DEFAULT '{}',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(source_type, source_id)
);

-- Indexes for pre-filtering
CREATE INDEX IF NOT EXISTS idx_embeddings_source_type ON embeddings(source_type);
CREATE INDEX IF NOT EXISTS idx_embeddings_priority ON embeddings(priority);
CREATE INDEX IF NOT EXISTS idx_embeddings_date_range ON embeddings(date_start, date_end);
CREATE INDEX IF NOT EXISTS idx_embeddings_is_important ON embeddings(is_important) WHERE is_important = TRUE;

-- HNSW index for vector search
CREATE INDEX IF NOT EXISTS idx_embeddings_vector ON embeddings
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

-- Search function with metadata pre-filtering
CREATE OR REPLACE FUNCTION match_context(
  query_embedding vector(1536),
  p_source_types TEXT[] DEFAULT NULL,
  p_priority TEXT[] DEFAULT NULL,
  p_date_from TIMESTAMPTZ DEFAULT NULL,
  p_date_to TIMESTAMPTZ DEFAULT NULL,
  p_is_important BOOLEAN DEFAULT NULL,
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 3
)
RETURNS TABLE (
  id UUID,
  source_type TEXT,
  source_id TEXT,
  content TEXT,
  metadata JSONB,
  similarity FLOAT
)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT
    e.id,
    e.source_type,
    e.source_id,
    e.content,
    e.metadata,
    1 - (e.embedding <=> query_embedding) AS similarity
  FROM embeddings e
  WHERE (p_source_types IS NULL OR e.source_type = ANY(p_source_types))
    AND (p_priority IS NULL OR e.priority = ANY(p_priority))
    AND (p_date_from IS NULL OR e.date_end >= p_date_from)
    AND (p_date_to IS NULL OR e.date_start <= p_date_to)
    AND (p_is_important IS NULL OR e.is_important = p_is_important)
    AND (1 - (e.embedding <=> query_embedding)) >= match_threshold
  ORDER BY e.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
