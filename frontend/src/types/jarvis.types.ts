export type JarvisState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error' | 'executing' | 'confirming';

export type VoiceRecorderState = 'idle' | 'requesting' | 'recording' | 'error';

export interface Briefing {
  id: string;
  type: 'proactive' | 'response';
  text: string;
  timestamp: Date;
}

export interface ConversationTurn {
  id: string;
  role: 'user' | 'jarvis';
  text: string;
  timestamp: Date;
}

// ============================================================================
// Tool Types
// ============================================================================

export type ToolCategory =
  | 'all'
  | 'communication'
  | 'productivity'
  | 'development'
  | 'data'
  | 'custom';

export type ToolExecutionStatus =
  | 'pending'
  | 'executing'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'rejected'
  | 'completed'
  | 'failed';

export interface ToolInfo {
  slug: string;
  name: string;
  toolkit: string;
  description: string;
  requiresAuth: boolean;
  isConnected: boolean;
  category?: ToolCategory;
}

export interface ToolExecution {
  id: string;
  toolName: string;
  action: string;
  status: ToolExecutionStatus;
  summary?: string;
  error?: string;
  timestamp: Date;
}

export interface ConfirmationRequest {
  id: string;
  toolName: string;
  action: string;
  spokenPrompt: string;
}
