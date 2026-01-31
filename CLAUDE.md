# CLAUDE.md — Proactive Jarvis Development Guide

## Project Overview

Proactive Jarvis is a voice-first AI assistant with proactive intelligence and natural conversation capabilities. This document defines the coding standards, architecture patterns, and best practices for building production-grade software.

**Note:** Frontend and backend are completely independent applications that communicate via REST API and WebSocket. They have their own type definitions and can be deployed separately.

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js (App Router) | 14.x | React framework |
| Tailwind CSS | 3.x | Styling |
| Framer Motion | 10.x | Animations |
| Zustand | 4.x | State management |
| Socket.io Client | 4.x | Real-time communication |
| Zod | 3.x | Runtime validation |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20.x LTS | Runtime |
| Express | 4.x | HTTP server |
| Socket.io | 4.x | WebSocket server |
| Zod | 3.x | Validation |
| OpenAI SDK | 4.x | LLM & Whisper |
| Eleven Labs | — | Text-to-speech |
| Winston | 3.x | Logging |

---

## Project Structure

```
jarvis/
├── frontend/                         # Next.js Application (Independent)
│   ├── src/
│   │   ├── app/                      # App Router
│   │   │   ├── (dashboard)/
│   │   │   │   ├── page.tsx          # Main dashboard
│   │   │   │   ├── layout.tsx
│   │   │   │   └── loading.tsx
│   │   │   ├── api/                  # API Routes (proxy to backend)
│   │   │   │   ├── voice/
│   │   │   │   │   ├── transcribe/route.ts
│   │   │   │   │   └── synthesize/route.ts
│   │   │   │   └── health/route.ts
│   │   │   ├── layout.tsx            # Root layout
│   │   │   ├── page.tsx              # Landing/redirect
│   │   │   └── globals.css
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                   # Reusable UI primitives
│   │   │   │   ├── button/
│   │   │   │   │   ├── Button.tsx
│   │   │   │   │   ├── Button.variants.ts
│   │   │   │   │   └── index.ts
│   │   │   │   ├── card/
│   │   │   │   │   ├── Card.tsx
│   │   │   │   │   └── index.ts
│   │   │   │   ├── modal/
│   │   │   │   │   ├── Modal.tsx
│   │   │   │   │   └── index.ts
│   │   │   │   ├── spinner/
│   │   │   │   │   ├── Spinner.tsx
│   │   │   │   │   └── index.ts
│   │   │   │   └── index.ts          # Barrel export all UI
│   │   │   │
│   │   │   ├── features/             # Feature-specific components
│   │   │   │   ├── jarvis-orb/
│   │   │   │   │   ├── JarvisOrb.tsx
│   │   │   │   │   ├── OrbGlow.tsx
│   │   │   │   │   ├── OrbPulse.tsx
│   │   │   │   │   ├── orb.constants.ts
│   │   │   │   │   ├── useOrbAnimation.ts
│   │   │   │   │   └── index.ts
│   │   │   │   ├── voice-input/
│   │   │   │   │   ├── VoiceInput.tsx
│   │   │   │   │   ├── MicButton.tsx
│   │   │   │   │   ├── VoiceWaveform.tsx
│   │   │   │   │   ├── useVoiceRecorder.ts
│   │   │   │   │   ├── usePushToTalk.ts
│   │   │   │   │   ├── useSilenceDetection.ts
│   │   │   │   │   └── index.ts
│   │   │   │   ├── audio-player/
│   │   │   │   │   ├── AudioPlayer.tsx
│   │   │   │   │   ├── AudioVisualizer.tsx
│   │   │   │   │   ├── useAudioStream.ts
│   │   │   │   │   ├── useAudioContext.ts
│   │   │   │   │   └── index.ts
│   │   │   │   ├── transcript/
│   │   │   │   │   ├── TranscriptView.tsx
│   │   │   │   │   ├── TranscriptItem.tsx
│   │   │   │   │   ├── TranscriptEmpty.tsx
│   │   │   │   │   └── index.ts
│   │   │   │   ├── briefing/
│   │   │   │   │   ├── BriefingCard.tsx
│   │   │   │   │   ├── BriefingList.tsx
│   │   │   │   │   ├── BriefingBadge.tsx
│   │   │   │   │   └── index.ts
│   │   │   │   ├── settings/
│   │   │   │   │   ├── SettingsPanel.tsx
│   │   │   │   │   ├── VoiceSettings.tsx
│   │   │   │   │   ├── NotificationSettings.tsx
│   │   │   │   │   └── index.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   └── layouts/
│   │   │       ├── DashboardLayout.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       ├── Header.tsx
│   │   │       └── index.ts
│   │   │
│   │   ├── hooks/                    # Shared custom hooks
│   │   │   ├── useSocket.ts
│   │   │   ├── useMediaPermissions.ts
│   │   │   ├── useKeyboardShortcut.ts
│   │   │   ├── useLocalStorage.ts
│   │   │   ├── useDebounce.ts
│   │   │   ├── useThrottle.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── lib/                      # Utilities & clients
│   │   │   ├── api/
│   │   │   │   ├── client.ts         # Axios/fetch wrapper
│   │   │   │   ├── endpoints.ts
│   │   │   │   └── index.ts
│   │   │   ├── socket/
│   │   │   │   ├── socketClient.ts
│   │   │   │   ├── socketEvents.ts
│   │   │   │   └── index.ts
│   │   │   ├── audio/
│   │   │   │   ├── audioContext.ts
│   │   │   │   ├── audioRecorder.ts
│   │   │   │   ├── audioStreamer.ts
│   │   │   │   ├── audioUtils.ts
│   │   │   │   └── index.ts
│   │   │   └── utils/
│   │   │       ├── cn.ts             # classnames utility
│   │   │       ├── format.ts
│   │   │       ├── validation.ts
│   │   │       └── index.ts
│   │   │
│   │   ├── stores/                   # Zustand stores
│   │   │   ├── jarvisStore.ts
│   │   │   ├── conversationStore.ts
│   │   │   ├── settingsStore.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── types/                    # Frontend-specific types
│   │   │   ├── jarvis.types.ts       # JarvisState, UI states
│   │   │   ├── conversation.types.ts # ConversationTurn, Message
│   │   │   ├── audio.types.ts        # AudioState, RecorderState
│   │   │   ├── api.types.ts          # API request/response types
│   │   │   ├── socket.types.ts       # Socket event payloads
│   │   │   └── index.ts
│   │   │
│   │   ├── constants/                # Frontend constants
│   │   │   ├── jarvisStates.ts
│   │   │   ├── voiceConfig.ts
│   │   │   ├── socketEvents.ts       # Must match backend events
│   │   │   └── index.ts
│   │   │
│   │   └── config/
│   │       ├── env.ts                # Type-safe env vars
│   │       └── index.ts
│   │
│   ├── public/
│   │   ├── sounds/
│   │   │   ├── activation.mp3
│   │   │   ├── deactivation.mp3
│   │   │   └── notification.mp3
│   │   └── images/
│   │       └── jarvis-logo.svg
│   │
│   ├── .env.local                    # Local environment (git ignored)
│   ├── .env.example                  # Example env file
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── postcss.config.js
│   ├── .eslintrc.json
│   └── package.json
│
├── backend/                          # Node.js + Express (Independent)
│   ├── src/
│   │   ├── index.ts                  # Entry point
│   │   ├── app.ts                    # Express app setup
│   │   ├── server.ts                 # HTTP + Socket server
│   │   │
│   │   ├── config/
│   │   │   ├── env.ts                # Environment validation
│   │   │   ├── constants.ts          # App constants
│   │   │   ├── cors.ts               # CORS configuration
│   │   │   └── index.ts
│   │   │
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── index.ts          # Route aggregator
│   │   │   │   ├── health.routes.ts
│   │   │   │   ├── voice.routes.ts
│   │   │   │   ├── chat.routes.ts
│   │   │   │   └── context.routes.ts
│   │   │   │
│   │   │   ├── controllers/
│   │   │   │   ├── health.controller.ts
│   │   │   │   ├── voice.controller.ts
│   │   │   │   ├── chat.controller.ts
│   │   │   │   ├── context.controller.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── middlewares/
│   │   │   │   ├── errorHandler.ts
│   │   │   │   ├── rateLimiter.ts
│   │   │   │   ├── validateRequest.ts
│   │   │   │   ├── requestLogger.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   └── validators/
│   │   │       ├── voice.validator.ts
│   │   │       ├── chat.validator.ts
│   │   │       ├── context.validator.ts
│   │   │       └── index.ts
│   │   │
│   │   ├── services/
│   │   │   ├── llm/
│   │   │   │   ├── llm.service.ts
│   │   │   │   ├── openai.client.ts
│   │   │   │   ├── prompts/
│   │   │   │   │   ├── briefing.prompt.ts
│   │   │   │   │   ├── conversation.prompt.ts
│   │   │   │   │   ├── system.prompt.ts
│   │   │   │   │   └── index.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── voice/
│   │   │   │   ├── tts.service.ts        # Eleven Labs TTS
│   │   │   │   ├── stt.service.ts        # Whisper STT
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── proactive/
│   │   │   │   ├── watcher.service.ts    # Background monitoring
│   │   │   │   ├── scheduler.service.ts  # Cron-like scheduling
│   │   │   │   ├── urgencyScorer.ts      # Decides when to interrupt
│   │   │   │   ├── briefingGenerator.ts  # Creates briefing content
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── context/
│   │   │   │   ├── context.service.ts    # Aggregates user context
│   │   │   │   ├── adapters/
│   │   │   │   │   ├── calendar.adapter.ts
│   │   │   │   │   ├── tasks.adapter.ts
│   │   │   │   │   ├── documents.adapter.ts
│   │   │   │   │   └── index.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── conversation/
│   │   │   │   ├── conversation.service.ts
│   │   │   │   ├── conversationMemory.ts
│   │   │   │   ├── turnManager.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   └── index.ts              # Service aggregator
│   │   │
│   │   ├── socket/
│   │   │   ├── index.ts              # Socket.io setup
│   │   │   ├── socketManager.ts      # Connection management
│   │   │   ├── events.ts             # Event constants
│   │   │   └── handlers/
│   │   │       ├── voice.handler.ts
│   │   │       ├── jarvis.handler.ts
│   │   │       ├── connection.handler.ts
│   │   │       └── index.ts
│   │   │
│   │   ├── data/                     # Mock data (for hackathon)
│   │   │   ├── mockCalendar.ts
│   │   │   ├── mockTasks.ts
│   │   │   ├── mockDocuments.ts
│   │   │   ├── mockCommunications.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── types/                    # Backend-specific types
│   │   │   ├── express.d.ts          # Express type extensions
│   │   │   ├── services.types.ts     # Service interfaces
│   │   │   ├── socket.types.ts       # Socket data types
│   │   │   ├── api.types.ts          # Request/response types
│   │   │   ├── context.types.ts      # Calendar, Task, Document
│   │   │   ├── llm.types.ts          # LLM request/response
│   │   │   ├── voice.types.ts        # TTS/STT types
│   │   │   └── index.ts
│   │   │
│   │   └── utils/
│   │       ├── logger.ts             # Winston logger
│   │       ├── asyncHandler.ts       # Async error wrapper
│   │       ├── ApiError.ts           # Custom error class
│   │       ├── httpStatus.ts         # HTTP status codes
│   │       └── index.ts
│   │
│   ├── tests/
│   │   ├── unit/
│   │   │   ├── services/
│   │   │   └── utils/
│   │   ├── integration/
│   │   │   └── api/
│   │   └── fixtures/
│   │       └── audio/
│   │
│   ├── .env                          # Local environment (git ignored)
│   ├── .env.example                  # Example env file
│   ├── tsconfig.json
│   ├── nodemon.json
│   ├── .eslintrc.json
│   └── package.json
│
├── scripts/
│   ├── dev.sh                        # Start both frontend & backend
│   └── setup.sh                      # Initial setup script
│
├── .gitignore
├── docker-compose.yml                # For production
├── PRD.md
├── CLAUDE.md
└── README.md
```

---

## API Contract (Frontend ↔ Backend)

Since frontend and backend are independent, they must agree on API contracts.

### REST Endpoints

```
# Health
GET  /api/health                    → { status: 'ok', timestamp: string }

# Voice
POST /api/voice/transcribe          → { success: boolean, data: { transcript: string } }
POST /api/voice/synthesize          → Audio stream (binary)

# Chat
POST /api/chat/message              → { success: boolean, data: { response: string, conversationId: string } }

# Context
GET  /api/context/current           → { success: boolean, data: UserContext }
POST /api/context/sync              → { success: boolean }
```

### Socket Events

```typescript
// ============================================================================
// Client → Server Events
// ============================================================================
'voice:start'        → {}                           // User started recording
'voice:audio'        → ArrayBuffer                  // Audio chunk
'voice:end'          → {}                           // User stopped recording
'jarvis:silence'     → {}                           // User wants Jarvis to stop

// ============================================================================
// Server → Client Events
// ============================================================================
'jarvis:state'       → { state: JarvisState }       // State change notification
'jarvis:thinking'    → {}                           // Processing started
'jarvis:speaking'    → { text: string }             // Response text
'jarvis:audio'       → ArrayBuffer                  // Audio chunk
'jarvis:done'        → {}                           // Response complete
'transcript'         → { role: 'user' | 'jarvis', text: string }
'proactive:alert'    → { briefing: Briefing }       // Proactive notification
'error'              → { message: string, code?: string }
```

---

## Coding Standards

### 1. TypeScript Strict Mode

All code must pass strict TypeScript checks.

```json
// tsconfig.json (both frontend and backend)
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  }
}
```

### 2. Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `JarvisOrb.tsx` |
| Hooks | camelCase with `use` prefix | `useVoiceRecorder.ts` |
| Services | camelCase with `.service` suffix | `tts.service.ts` |
| Types | PascalCase with descriptive suffix | `JarvisState`, `BriefingResponse` |
| Constants | SCREAMING_SNAKE_CASE | `SOCKET_EVENTS`, `MAX_AUDIO_DURATION` |
| Files (non-components) | camelCase | `socketClient.ts`, `audioUtils.ts` |

### 3. Component Architecture (Frontend)

**Atomic Design Pattern:**

```
ui/          → Atoms (Button, Input, Card, Spinner)
features/    → Molecules + Organisms (JarvisOrb, VoiceInput, Transcript)
layouts/     → Templates (DashboardLayout)
app/         → Pages
```

**Component File Structure:**

```typescript
// components/features/jarvis-orb/JarvisOrb.tsx

'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useOrbAnimation } from './useOrbAnimation';
import { ORB_SIZES, ORB_COLORS } from './orb.constants';
import { OrbGlow } from './OrbGlow';
import { OrbPulse } from './OrbPulse';
import type { JarvisState } from '@/types';

// ============================================================================
// Types
// ============================================================================
interface JarvisOrbProps {
  state: JarvisState;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onActivate?: () => void;
}

// ============================================================================
// Component
// ============================================================================
export const JarvisOrb = memo(function JarvisOrb({
  state,
  size = 'md',
  className,
  onActivate,
}: JarvisOrbProps) {
  const { scale, opacity, glowIntensity } = useOrbAnimation(state);

  return (
    <motion.div
      className={cn(
        'relative rounded-full cursor-pointer',
        ORB_SIZES[size],
        ORB_COLORS[state],
        className
      )}
      animate={{ scale, opacity }}
      onClick={onActivate}
      role="button"
      aria-label={`Jarvis is ${state}. Click to activate.`}
      tabIndex={0}
    >
      <OrbGlow intensity={glowIntensity} color={state} />
      <OrbPulse active={state === 'listening'} />
    </motion.div>
  );
});

JarvisOrb.displayName = 'JarvisOrb';
```

**Barrel Exports:**

```typescript
// components/features/jarvis-orb/index.ts

export { JarvisOrb } from './JarvisOrb';
export { OrbGlow } from './OrbGlow';
export { OrbPulse } from './OrbPulse';
export { useOrbAnimation } from './useOrbAnimation';
export * from './orb.constants';
```

### 4. Custom Hooks Pattern (Frontend)

```typescript
// hooks/useVoiceRecorder.ts

import { useState, useCallback, useRef, useEffect } from 'react';
import type { VoiceRecorderState } from '@/types';

// ============================================================================
// Types
// ============================================================================
interface UseVoiceRecorderOptions {
  onAudioData?: (data: Blob) => void;
  onError?: (error: Error) => void;
  sampleRate?: number;
}

interface UseVoiceRecorderReturn {
  state: VoiceRecorderState;
  isRecording: boolean;
  error: Error | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  cancelRecording: () => void;
}

// ============================================================================
// Hook
// ============================================================================
export function useVoiceRecorder(
  options: UseVoiceRecorderOptions = {}
): UseVoiceRecorderReturn {
  const { onAudioData, onError, sampleRate = 16000 } = options;

  const [state, setState] = useState<VoiceRecorderState>('idle');
  const [error, setError] = useState<Error | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      mediaRecorderRef.current?.stream
        .getTracks()
        .forEach((track) => track.stop());
    };
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setState('requesting');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate, channelCount: 1, echoCancellation: true },
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
          onAudioData?.(event.data);
        }
      };

      mediaRecorder.start(100);
      setState('recording');
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Recording failed');
      setState('error');
      setError(error);
      onError?.(error);
    }
  }, [onAudioData, onError, sampleRate]);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current;
      if (!mediaRecorder || mediaRecorder.state === 'inactive') {
        setState('idle');
        resolve(null);
        return;
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        chunksRef.current = [];
        setState('idle');
        mediaRecorder.stream.getTracks().forEach((track) => track.stop());
        resolve(blob);
      };

      mediaRecorder.stop();
    });
  }, []);

  const cancelRecording = useCallback(() => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }
    chunksRef.current = [];
    setState('idle');
  }, []);

  return {
    state,
    isRecording: state === 'recording',
    error,
    startRecording,
    stopRecording,
    cancelRecording,
  };
}
```

### 5. State Management - Zustand (Frontend)

```typescript
// stores/jarvisStore.ts

import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { JarvisState, Briefing } from '@/types';

// ============================================================================
// Types
// ============================================================================
interface JarvisStoreState {
  state: JarvisState;
  currentBriefing: Briefing | null;
  isAudioPlaying: boolean;
  volume: number;
  isMuted: boolean;
}

interface JarvisStoreActions {
  setState: (state: JarvisState) => void;
  setBriefing: (briefing: Briefing | null) => void;
  setAudioPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  silence: () => void;
  reset: () => void;
}

type JarvisStore = JarvisStoreState & JarvisStoreActions;

// ============================================================================
// Initial State
// ============================================================================
const initialState: JarvisStoreState = {
  state: 'idle',
  currentBriefing: null,
  isAudioPlaying: false,
  volume: 0.8,
  isMuted: false,
};

// ============================================================================
// Store
// ============================================================================
export const useJarvisStore = create<JarvisStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialState,

      setState: (state) => set({ state }, false, 'jarvis/setState'),
      setBriefing: (briefing) => set({ currentBriefing: briefing }, false, 'jarvis/setBriefing'),
      setAudioPlaying: (playing) => set({ isAudioPlaying: playing }, false, 'jarvis/setAudioPlaying'),
      setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }, false, 'jarvis/setVolume'),
      toggleMute: () => set({ isMuted: !get().isMuted }, false, 'jarvis/toggleMute'),
      silence: () => set({ isAudioPlaying: false, state: 'idle', currentBriefing: null }, false, 'jarvis/silence'),
      reset: () => set(initialState, false, 'jarvis/reset'),
    })),
    { name: 'jarvis-store' }
  )
);

// ============================================================================
// Selectors
// ============================================================================
export const selectJarvisState = (state: JarvisStore) => state.state;
export const selectIsAudioPlaying = (state: JarvisStore) => state.isAudioPlaying;
export const selectCurrentBriefing = (state: JarvisStore) => state.currentBriefing;
export const selectVolume = (state: JarvisStore) => state.volume;
export const selectIsMuted = (state: JarvisStore) => state.isMuted;
export const selectEffectiveVolume = (state: JarvisStore) => state.isMuted ? 0 : state.volume;
```

### 6. Service Layer Pattern (Backend)

```typescript
// services/voice/tts.service.ts

import { ElevenLabsClient } from 'elevenlabs';
import { env } from '@/config/env';
import { logger } from '@/utils/logger';
import { ApiError } from '@/utils/ApiError';
import type { TTSOptions } from '@/types';

// ============================================================================
// Service
// ============================================================================
class TTSService {
  private client: ElevenLabsClient;
  private defaultVoiceId: string;
  private defaultModelId: string;

  constructor() {
    this.client = new ElevenLabsClient({ apiKey: env.ELEVEN_LABS_API_KEY });
    this.defaultVoiceId = env.ELEVEN_LABS_VOICE_ID;
    this.defaultModelId = 'eleven_turbo_v2_5';
  }

  async synthesize(text: string, options: TTSOptions = {}): Promise<Buffer> {
    const voiceId = options.voiceId ?? this.defaultVoiceId;

    logger.info('TTS synthesis started', { textLength: text.length, voiceId });

    try {
      const audio = await this.client.generate({
        voice: voiceId,
        text,
        model_id: this.defaultModelId,
        voice_settings: {
          stability: options.stability ?? 0.5,
          similarity_boost: options.similarityBoost ?? 0.75,
        },
      });

      const chunks: Buffer[] = [];
      for await (const chunk of audio) {
        chunks.push(Buffer.from(chunk));
      }

      return Buffer.concat(chunks);
    } catch (error) {
      logger.error('TTS synthesis failed', { error });
      throw ApiError.internal('Voice synthesis failed');
    }
  }

  async *synthesizeStream(text: string, options: TTSOptions = {}): AsyncGenerator<Buffer> {
    const voiceId = options.voiceId ?? this.defaultVoiceId;

    logger.info('TTS streaming started', { textLength: text.length });

    try {
      const audioStream = await this.client.generate({
        voice: voiceId,
        text,
        model_id: this.defaultModelId,
        stream: true,
      });

      for await (const chunk of audioStream) {
        yield Buffer.from(chunk);
      }
    } catch (error) {
      logger.error('TTS streaming failed', { error });
      throw ApiError.internal('Voice streaming failed');
    }
  }
}

export const ttsService = new TTSService();
```

### 7. Controller Pattern (Backend)

```typescript
// api/controllers/voice.controller.ts

import type { Request, Response, NextFunction } from 'express';
import { ttsService, sttService } from '@/services/voice';
import { logger } from '@/utils/logger';
import { ApiError } from '@/utils/ApiError';
import { HTTP_STATUS } from '@/utils/httpStatus';
import type { TranscribeBody, SynthesizeBody } from '@/types';

class VoiceController {
  async transcribe(req: Request, res: Response, next: NextFunction) {
    try {
      const { audio, language } = req.body as TranscribeBody;

      if (!audio) {
        throw ApiError.badRequest('Audio data is required');
      }

      const audioBuffer = Buffer.from(audio, 'base64');
      const transcript = await sttService.transcribe(audioBuffer, { language });

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { transcript },
      });
    } catch (error) {
      next(error);
    }
  }

  async synthesize(req: Request, res: Response, next: NextFunction) {
    try {
      const { text, voiceId, stream = false } = req.body as SynthesizeBody;

      if (!text?.trim()) {
        throw ApiError.badRequest('Text is required');
      }

      if (text.length > 5000) {
        throw ApiError.badRequest('Text exceeds maximum length');
      }

      if (stream) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Transfer-Encoding', 'chunked');

        for await (const chunk of ttsService.synthesizeStream(text, { voiceId })) {
          res.write(chunk);
        }
        res.end();
      } else {
        const audioBuffer = await ttsService.synthesize(text, { voiceId });
        res.setHeader('Content-Type', 'audio/mpeg');
        res.send(audioBuffer);
      }
    } catch (error) {
      next(error);
    }
  }
}

export const voiceController = new VoiceController();
```

### 8. Socket Handler Pattern (Backend)

```typescript
// socket/handlers/voice.handler.ts

import type { Server, Socket } from 'socket.io';
import { sttService, ttsService } from '@/services/voice';
import { llmService } from '@/services/llm';
import { SOCKET_EVENTS } from '@/socket/events';
import { logger } from '@/utils/logger';

export function registerVoiceHandlers(io: Server, socket: Socket) {
  const audioChunks: Buffer[] = [];
  let isProcessing = false;

  socket.on(SOCKET_EVENTS.CLIENT.VOICE_START, () => {
    if (isProcessing) return;
    audioChunks.length = 0;
    logger.info('Voice recording started', { socketId: socket.id });
    socket.emit(SOCKET_EVENTS.SERVER.STATE_CHANGE, { state: 'listening' });
  });

  socket.on(SOCKET_EVENTS.CLIENT.VOICE_AUDIO, (chunk: ArrayBuffer) => {
    if (!isProcessing) {
      audioChunks.push(Buffer.from(chunk));
    }
  });

  socket.on(SOCKET_EVENTS.CLIENT.VOICE_END, async () => {
    if (isProcessing || audioChunks.length === 0) return;
    isProcessing = true;

    try {
      socket.emit(SOCKET_EVENTS.SERVER.STATE_CHANGE, { state: 'thinking' });

      const audioBuffer = Buffer.concat(audioChunks);
      audioChunks.length = 0;

      const transcript = await sttService.transcribe(audioBuffer);
      socket.emit(SOCKET_EVENTS.SERVER.TRANSCRIPT, { role: 'user', text: transcript });

      const response = await llmService.generateResponse(transcript);
      socket.emit(SOCKET_EVENTS.SERVER.STATE_CHANGE, { state: 'speaking' });
      socket.emit(SOCKET_EVENTS.SERVER.JARVIS_SPEAKING, { text: response });

      for await (const audioChunk of ttsService.synthesizeStream(response)) {
        socket.emit(SOCKET_EVENTS.SERVER.JARVIS_AUDIO, audioChunk);
      }

      socket.emit(SOCKET_EVENTS.SERVER.JARVIS_DONE);
      socket.emit(SOCKET_EVENTS.SERVER.STATE_CHANGE, { state: 'idle' });
    } catch (error) {
      logger.error('Voice processing failed', { error, socketId: socket.id });
      socket.emit(SOCKET_EVENTS.SERVER.ERROR, { message: 'Processing failed' });
      socket.emit(SOCKET_EVENTS.SERVER.STATE_CHANGE, { state: 'idle' });
    } finally {
      isProcessing = false;
    }
  });

  socket.on(SOCKET_EVENTS.CLIENT.JARVIS_SILENCE, () => {
    logger.info('Jarvis silenced', { socketId: socket.id });
    socket.emit(SOCKET_EVENTS.SERVER.STATE_CHANGE, { state: 'idle' });
  });
}
```

---

## Type Definitions

### Frontend Types

```typescript
// frontend/src/types/jarvis.types.ts

export type JarvisState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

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
```

```typescript
// frontend/src/types/socket.types.ts

export interface ServerToClientEvents {
  'jarvis:state': (data: { state: JarvisState }) => void;
  'jarvis:thinking': () => void;
  'jarvis:speaking': (data: { text: string }) => void;
  'jarvis:audio': (chunk: ArrayBuffer) => void;
  'jarvis:done': () => void;
  'transcript': (data: { role: 'user' | 'jarvis'; text: string }) => void;
  'proactive:alert': (data: { briefing: Briefing }) => void;
  'error': (data: { message: string; code?: string }) => void;
}

export interface ClientToServerEvents {
  'voice:start': () => void;
  'voice:audio': (chunk: ArrayBuffer) => void;
  'voice:end': () => void;
  'jarvis:silence': () => void;
}
```

### Backend Types

```typescript
// backend/src/types/voice.types.ts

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
```

```typescript
// backend/src/types/context.types.ts

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  participants: string[];
  description?: string;
}

export interface Task {
  id: string;
  title: string;
  deadline: Date;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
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
```

---

## Security Best Practices

### 1. Environment Variables

```typescript
// backend/src/config/env.ts

import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  CORS_ORIGIN: z.string().url().default('http://localhost:3000'),
  RATE_LIMIT_MAX: z.string().transform(Number).default('100'),
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY is required'),
  ELEVEN_LABS_API_KEY: z.string().min(1, 'ELEVEN_LABS_API_KEY is required'),
  ELEVEN_LABS_VOICE_ID: z.string().min(1, 'ELEVEN_LABS_VOICE_ID is required'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
```

```typescript
// frontend/src/config/env.ts

import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().default('http://localhost:3001'),
  NEXT_PUBLIC_SOCKET_URL: z.string().url().default('http://localhost:3001'),
});

export const env = envSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
});
```

### 2. Input Validation

```typescript
// backend/src/api/validators/voice.validator.ts

import { z } from 'zod';

export const transcribeSchema = z.object({
  body: z.object({
    audio: z.string().min(1, 'Audio data is required'),
    language: z.string().length(2).optional(),
  }),
});

export const synthesizeSchema = z.object({
  body: z.object({
    text: z.string().min(1).max(5000).trim(),
    voiceId: z.string().optional(),
    stream: z.boolean().optional().default(false),
  }),
});
```

### 3. Rate Limiting

```typescript
// backend/src/api/middlewares/rateLimiter.ts

import rateLimit from 'express-rate-limit';
import { env } from '@/config/env';

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.RATE_LIMIT_MAX,
  message: { success: false, error: 'Too many requests' },
});

export const voiceLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, error: 'Voice rate limit exceeded' },
});
```

### 4. Error Handling

```typescript
// backend/src/utils/ApiError.ts

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static badRequest(message: string) { return new ApiError(400, message); }
  static unauthorized(message = 'Unauthorized') { return new ApiError(401, message); }
  static forbidden(message = 'Forbidden') { return new ApiError(403, message); }
  static notFound(message = 'Not found') { return new ApiError(404, message); }
  static internal(message = 'Internal server error') { return new ApiError(500, message, false); }
}
```

```typescript
// backend/src/api/middlewares/errorHandler.ts

import type { ErrorRequestHandler } from 'express';
import { ApiError } from '@/utils/ApiError';
import { logger } from '@/utils/logger';
import { env } from '@/config/env';

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  logger.error('Error', { error: err.message, path: req.path });

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ success: false, error: err.message });
  }

  return res.status(500).json({
    success: false,
    error: env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
};
```

### 5. CORS Configuration

```typescript
// backend/src/config/cors.ts

import cors from 'cors';
import { env } from './env';

export const corsMiddleware = cors({
  origin: env.NODE_ENV === 'production'
    ? env.CORS_ORIGIN
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST'],
  credentials: true,
});
```

### 6. Secure Headers (Frontend)

```javascript
// frontend/next.config.js

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'microphone=(self)' },
];

module.exports = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};
```

---

## Development Commands

```bash
# ============================================================================
# Frontend (from /frontend)
# ============================================================================
cd frontend
npm install
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run lint         # ESLint
npm run type-check   # TypeScript check

# ============================================================================
# Backend (from /backend)
# ============================================================================
cd backend
npm install
npm run dev          # Start with nodemon (port 3001)
npm run build        # Compile TypeScript
npm run start        # Production server
npm run lint         # ESLint
npm run test         # Run tests
```

---

## Import Aliases

### Frontend

```typescript
import { Button, Card } from '@/components/ui';
import { JarvisOrb, VoiceInput } from '@/components/features';
import { useSocket, useKeyboardShortcut } from '@/hooks';
import { useJarvisStore, selectJarvisState } from '@/stores';
import { cn } from '@/lib/utils';
import { env } from '@/config';
import type { JarvisState, Briefing } from '@/types';
```

### Backend

```typescript
import { ttsService, sttService } from '@/services/voice';
import { llmService } from '@/services/llm';
import { voiceController } from '@/api/controllers';
import { validateRequest, errorHandler } from '@/api/middlewares';
import { env } from '@/config';
import { logger, ApiError } from '@/utils';
import type { TTSOptions, UserContext } from '@/types';
```

---

## Checklists

### Component Checklist
- [ ] TypeScript interfaces for props
- [ ] memo/useCallback for performance
- [ ] Accessibility (aria-*, role)
- [ ] Error & loading states
- [ ] Barrel export

### API Endpoint Checklist
- [ ] Zod validation
- [ ] Proper HTTP status codes
- [ ] Rate limiting
- [ ] Error handling
- [ ] Request logging

### Service Checklist
- [ ] Single responsibility
- [ ] Typed inputs/outputs
- [ ] Error handling with ApiError
- [ ] Logging

---

*Frontend and backend are independent. Keep socket events and API contracts in sync manually.*
