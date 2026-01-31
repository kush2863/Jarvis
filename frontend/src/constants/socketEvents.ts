export const SOCKET_EVENTS = {
  CLIENT: {
    VOICE_START: 'voice:start',
    VOICE_AUDIO: 'voice:audio',
    VOICE_END: 'voice:end',
    JARVIS_SILENCE: 'jarvis:silence',
    TOOLS_PREFERENCES: 'tools:preferences',
  },
  SERVER: {
    JARVIS_STATE: 'jarvis:state',
    JARVIS_THINKING: 'jarvis:thinking',
    JARVIS_SPEAKING: 'jarvis:speaking',
    JARVIS_AUDIO: 'jarvis:audio',
    JARVIS_DONE: 'jarvis:done',
    TRANSCRIPT: 'transcript',
    PROACTIVE_ALERT: 'proactive:alert',
    ERROR: 'error',
    // Tool events
    TOOL_EXECUTING: 'tool:executing',
    TOOL_RESULT: 'tool:result',
    TOOL_ERROR: 'tool:error',
    TOOL_AWAITING_CONFIRMATION: 'tool:awaiting_confirmation',
    TOOLS_AVAILABLE: 'tools:available',
  },
} as const;
