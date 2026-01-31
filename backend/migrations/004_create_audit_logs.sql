-- Migration: Create audit logs table for security and compliance
-- Run this in your Supabase SQL Editor

-- ============================================================================
-- Step 1: Create audit_logs table
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Step 2: Create indexes for common queries
-- ============================================================================

-- Index for querying logs by user and time
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created
  ON audit_logs(user_id, created_at DESC);

-- Index for querying by action type
CREATE INDEX IF NOT EXISTS idx_audit_logs_action
  ON audit_logs(action);

-- Index for querying by resource
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource
  ON audit_logs(resource_type, resource_id);

-- Index for time-based queries (log rotation, analytics)
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON audit_logs(created_at DESC);

-- ============================================================================
-- Step 3: Row Level Security
-- ============================================================================

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can view their own audit logs
CREATE POLICY "Users can view own audit logs" ON audit_logs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Only service role can insert audit logs (from backend)
CREATE POLICY "Service role can insert audit logs" ON audit_logs
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Service role full access for admin operations
CREATE POLICY "Service role full access audit logs" ON audit_logs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================================================
-- Step 4: Create helper function for inserting audit logs
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_audit_log(
  p_user_id UUID,
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb,
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO audit_logs (
    user_id,
    action,
    resource_type,
    resource_id,
    metadata,
    ip_address,
    user_agent
  ) VALUES (
    p_user_id,
    p_action,
    p_resource_type,
    p_resource_id,
    p_metadata,
    p_ip_address,
    p_user_agent
  )
  RETURNING id INTO log_id;

  RETURN log_id;
END;
$$;

-- ============================================================================
-- Step 5: Create view for common audit log queries
-- ============================================================================

CREATE OR REPLACE VIEW public.recent_audit_logs AS
SELECT
  al.id,
  al.user_id,
  up.display_name as user_display_name,
  al.action,
  al.resource_type,
  al.resource_id,
  al.metadata,
  al.ip_address,
  al.created_at
FROM audit_logs al
LEFT JOIN user_profiles up ON al.user_id = up.id
WHERE al.created_at > NOW() - INTERVAL '24 hours'
ORDER BY al.created_at DESC;

-- ============================================================================
-- Common Audit Actions Reference:
-- - auth.login
-- - auth.logout
-- - auth.register
-- - voice.transcribe
-- - voice.synthesize
-- - tool.execute
-- - tool.confirm
-- - tool.reject
-- - embedding.create
-- - embedding.delete
-- - profile.update
-- ============================================================================
