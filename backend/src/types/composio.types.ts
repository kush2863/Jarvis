// ============================================================================
// Composio Tool Types
// ============================================================================

/**
 * Tool category for filtering
 */
export type ToolCategory =
  | 'all'
  | 'communication'  // Gmail, Slack, Discord
  | 'productivity'   // Calendar, Tasks, Notion
  | 'development'    // GitHub, GitLab, Linear
  | 'data'          // HackerNews, Reddit, etc.
  | 'custom';

/**
 * Tool execution status
 */
export type ToolExecutionStatus =
  | 'pending'
  | 'executing'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'rejected'
  | 'completed'
  | 'failed';

/**
 * Tool information for display
 */
export interface ToolInfo {
  slug: string;
  name: string;
  toolkit: string;
  description: string;
  requiresAuth: boolean;
  isConnected: boolean;
  category?: ToolCategory;
}

/**
 * Tool execution request
 */
export interface ToolExecutionRequest {
  id: string;
  toolSlug: string;
  toolName: string;
  action: string;
  arguments: Record<string, unknown>;
  requiresConfirmation: boolean;
  timestamp: Date;
}

/**
 * Tool execution result
 */
export interface ToolExecutionResult {
  id: string;
  toolSlug: string;
  success: boolean;
  data?: unknown;
  error?: string;
  executionTimeMs: number;
  timestamp: Date;
}

/**
 * Confirmation request for voice confirmation flow
 */
export interface ConfirmationRequest {
  id: string;
  toolSlug: string;
  toolName: string;
  action: string;
  spokenPrompt: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'expired';
  createdAt: Date;
  expiresAt: Date;
}

/**
 * Agentic loop iteration
 */
export interface AgentIteration {
  index: number;
  userMessage?: string;
  assistantMessage?: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolCallResult[];
}

/**
 * Tool call from LLM
 */
export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

/**
 * Tool call result
 */
export interface ToolCallResult {
  toolCallId: string;
  toolName: string;
  success: boolean;
  result?: unknown;
  error?: string;
}

/**
 * Composio session info
 */
export interface ComposioSession {
  sessionId: string;
  userId: string;
  mcpUrl: string;
  createdAt: Date;
  toolkits: string[];
}

/**
 * Tool Router configuration
 */
export interface ToolRouterConfig {
  toolkits?: string[];
  manageConnections?: boolean;
  tags?: string[];
}

// ============================================================================
// Socket Event Types for Tools
// ============================================================================

/**
 * Tool executing event data
 */
export interface ToolExecutingEvent {
  id: string;
  toolName: string;
  action: string;
}

/**
 * Tool result event data
 */
export interface ToolResultEvent {
  id: string;
  toolName: string;
  success: boolean;
  summary: string;
}

/**
 * Tool error event data
 */
export interface ToolErrorEvent {
  id: string;
  toolName: string;
  error: string;
}

/**
 * Tool awaiting confirmation event data
 */
export interface ToolAwaitingConfirmationEvent {
  id: string;
  toolName: string;
  action: string;
  spokenPrompt: string;
}

/**
 * Available tools event data
 */
export interface ToolsAvailableEvent {
  tools: ToolInfo[];
}

// ============================================================================
// Gemini Function Calling Types
// ============================================================================

/**
 * Gemini function declaration
 */
export interface GeminiFunctionDeclaration {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

/**
 * Gemini function call
 */
export interface GeminiFunctionCall {
  name: string;
  args: Record<string, unknown>;
}

/**
 * Gemini function response
 */
export interface GeminiFunctionResponse {
  name: string;
  response: {
    result?: unknown;
    error?: string;
  };
}
