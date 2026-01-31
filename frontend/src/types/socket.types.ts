import type { JarvisState, Briefing, ToolInfo } from './jarvis.types';

// ============================================================================
// Tool Event Payloads
// ============================================================================

export interface ToolExecutingEvent {
  id: string;
  toolName: string;
  action: string;
}

export interface ToolResultEvent {
  id: string;
  toolName: string;
  success: boolean;
  summary: string;
}

export interface ToolErrorEvent {
  id: string;
  toolName: string;
  error: string;
}

export interface ToolAwaitingConfirmationEvent {
  id: string;
  toolName: string;
  action: string;
  spokenPrompt: string;
}

export interface ToolsAvailableEvent {
  tools: ToolInfo[];
}

// ============================================================================
// Socket Event Interfaces
// ============================================================================

export interface ServerToClientEvents {
  'jarvis:state': (data: { state: JarvisState }) => void;
  'jarvis:thinking': () => void;
  'jarvis:speaking': (data: { text: string }) => void;
  'jarvis:audio': (chunk: ArrayBuffer) => void;
  'jarvis:done': () => void;
  'transcript': (data: { role: 'user' | 'jarvis'; text: string }) => void;
  'proactive:alert': (data: { briefing: Briefing }) => void;
  error: (data: { message: string; code?: string }) => void;
  // Tool events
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
