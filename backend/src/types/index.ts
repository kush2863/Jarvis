// ============================================================================
// Jarvis State Types
// ============================================================================
export type JarvisState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error' | 'executing' | 'confirming';

// Re-export Composio types - must be before they're used in this file
export * from './composio.types.js';

// Import the event types for use in this file
import type {
  ToolExecutingEvent,
  ToolResultEvent,
  ToolErrorEvent,
  ToolAwaitingConfirmationEvent,
  ToolsAvailableEvent,
} from './composio.types.js';

// ============================================================================
// Voice Types
// ============================================================================
export interface TTSOptions {
  voiceId?: string;
  modelId?: string;
  stability?: number;
  similarityBoost?: number;
}

export interface STTOptions {
  language?: string;
}

export interface TranscribeBody {
  audio: string; // base64
  language?: string;
}

export interface SynthesizeBody {
  text: string;
  voiceId?: string;
  stream?: boolean;
}

// ============================================================================
// LLM Types
// ============================================================================
export interface LLMMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface LLMOptions {
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

// ============================================================================
// Context Types
// ============================================================================
export interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  participants: string[];
  description?: string;
  location?: string;
  isImportant?: boolean;
}

export interface Task {
  id: string;
  title: string;
  deadline: Date;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  project?: string;
}

export interface Document {
  id: string;
  title: string;
  author: string;
  lastModified: Date;
  isRead: boolean;
  summary?: string;
}

export interface UserContext {
  calendar: CalendarEvent[];
  tasks: Task[];
  documents: Document[];
  lastUpdated: Date;
}

// ============================================================================
// Socket Types
// ============================================================================
export interface ServerToClientEvents {
  'jarvis:state': (data: { state: JarvisState }) => void;
  'jarvis:thinking': () => void;
  'jarvis:speaking': (data: { text: string }) => void;
  'jarvis:audio': (chunk: Buffer) => void;
  'jarvis:done': () => void;
  transcript: (data: { role: 'user' | 'jarvis'; text: string }) => void;
  'proactive:alert': (data: { briefing: Briefing }) => void;
  error: (data: { message: string; code?: string }) => void;
  // Tool execution events
  'tool:executing': (data: ToolExecutingEvent) => void;
  'tool:result': (data: ToolResultEvent) => void;
  'tool:error': (data: ToolErrorEvent) => void;
  'tool:awaiting_confirmation': (data: ToolAwaitingConfirmationEvent) => void;
  'tools:available': (data: ToolsAvailableEvent) => void;
}

export interface ClientToServerEvents {
  'voice:start': () => void;
  'voice:audio': (chunk: ArrayBuffer) => void;
  'voice:end': () => void;
  'jarvis:silence': () => void;
  // Tool preferences
  'tools:preferences': (data: { enabledCategories: string[] }) => void;
}

// ============================================================================
// Briefing Types
// ============================================================================
export interface Briefing {
  id: string;
  type: 'proactive' | 'response';
  text: string;
  timestamp: Date;
  urgency?: 'low' | 'medium' | 'high';
  relatedEvent?: CalendarEvent;
}

// ============================================================================
// Conversation Types
// ============================================================================
export interface ConversationTurn {
  id: string;
  role: 'user' | 'jarvis';
  text: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  turns: ConversationTurn[];
  startedAt: Date;
  lastActivity: Date;
}
