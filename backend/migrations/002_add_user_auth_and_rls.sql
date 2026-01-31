-- Migration: Add user authentication support and Row Level Security to embeddings
-- Run this in your Supabase SQL Editor

-- ============================================================================
-- Step 1: Add user_id column to embeddings table
-- ============================================================================

-- Add user_id column referencing auth.users
ALTER TABLE embeddings
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for user-based queries
CREATE INDEX IF NOT EXISTS idx_embeddings_user_id ON embeddings(user_id);

-- ============================================================================
-- Step 2: Update unique constraint to be user-scoped
-- ============================================================================

-- Drop the old constraint (source_type + source_id unique globally)
ALTER TABLE embeddings DROP CONSTRAINT IF EXISTS embeddings_source_type_source_id_key;

-- Add new constraint (user_id + source_type + source_id unique per user)
ALTER TABLE embeddings ADD CONSTRAINT embeddings_user_source_unique
  UNIQUE(user_id, source_type, source_id);

-- ============================================================================
-- Step 3: Enable Row Level Security
-- ============================================================================

ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can only CRUD their own embeddings
CREATE POLICY "Users can CRUD own embeddings" ON embeddings
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Service role bypasses RLS for server-side operations
CREATE POLICY "Service role bypass" ON embeddings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================================
-- Step 4: Update match_context function with user filtering
-- ============================================================================

CREATE OR REPLACE FUNCTION match_context(
  query_embedding vector(1536),
  p_user_id UUID DEFAULT NULL,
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
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
  WHERE (p_user_id IS NULL OR e.user_id = p_user_id)
    AND (p_source_types IS NULL OR e.source_type = ANY(p_source_types))
    AND (p_priority IS NULL OR e.priority = ANY(p_priority))
    AND (p_date_from IS NULL OR e.date_end >= p_date_from)
    AND (p_date_to IS NULL OR e.date_start <= p_date_to)
    AND (p_is_important IS NULL OR e.is_important = p_is_important)
    AND (1 - (e.embedding <=> query_embedding)) >= match_threshold
  ORDER BY e.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ============================================================================
-- Note: After migrating existing data, run this to make user_id required:
-- ALTER TABLE embeddings ALTER COLUMN user_id SET NOT NULL;
-- ============================================================================
