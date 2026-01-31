                            # Product Requirements Document (PRD)
## Proactive Jarvis — AI-Powered Anticipatory Voice Assistant

**Version:** 1.1
**Date:** January 31, 2026
**Author:** Kushagra
**Track:** Solo Participation

---

## 1. Executive Summary

**Proactive Jarvis** is a voice-first AI assistant that combines two breakthrough capabilities:

1. **Proactive Intelligence** — Anticipates your needs and speaks to you before you ask
2. **Natural Conversation** — Engage in real-time voice dialogue, just like Tony Stark

Unlike traditional chatbots that wait for typed input, Jarvis listens, speaks, and thinks — creating the most immersive AI assistant experience possible in a web browser.

### Tagline
> "Your AI that knows what you need — and talks back."

---

## 2. Problem Statement

### The Context Collapse Problem
Knowledge workers spend **23 minutes on average** to regain focus after a context switch. Before meetings, they scramble to recall what's relevant.

### The Interaction Friction Problem
Current AI assistants require:
- Typing queries (slow, breaks flow)
- Reading responses (cognitive load)
- Manual context-setting every conversation

### The Gap
No web-based tool provides **proactive voice briefings + natural voice conversation** in a unified experience.

---

## 3. Solution Overview

### Two Modes of Interaction

```
┌─────────────────────────────────────────────────────────────────┐
│                        PROACTIVE MODE                           │
│   Jarvis monitors your context and speaks when it matters       │
│                                                                 │
│   🔊 "You have a meeting in 15 minutes. Here's what you need    │
│       to know..."                                               │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      CONVERSATION MODE                          │
│   You speak to Jarvis, Jarvis responds naturally                │
│                                                                 │
│   🎤 "Jarvis, what's on my calendar tomorrow?"                  │
│   🔊 "Tomorrow you have three meetings. The first is..."        │
│   🎤 "Reschedule the last one to Friday."                       │
│   🔊 "Done. I've moved your 4pm sync to Friday at the same      │
│       time. Shall I notify the attendees?"                      │
└─────────────────────────────────────────────────────────────────┘
```

### The Complete Jarvis Experience

| Capability | Description |
|------------|-------------|
| **Watches** | Monitors calendar, tasks, documents in background |
| **Thinks** | LLM analyzes context and generates insights |
| **Speaks** | Eleven Labs delivers natural voice output |
| **Listens** | Whisper API transcribes your voice input |
| **Converses** | Maintains dialogue context for natural back-and-forth |
| **Remembers** | Conversation history persists across sessions |

---

## 4. Target Users

### Primary Persona: "Overloaded Operator"
- **Role:** Product Manager, Engineering Lead, Startup Founder
- **Pain Points:** Too many meetings, no prep time, constant context-switching
- **Goal:** Hands-free productivity — talk to your computer like Iron Man

### Secondary Persona: "Ambient Computing Enthusiast"
- **Role:** Early adopter, tech enthusiast
- **Pain Points:** Current voice assistants feel robotic and limited
- **Goal:** Experience the future of human-computer interaction

---

## 5. Core Features & Requirements

### 5.1 Proactive Mode (Jarvis Initiates)

| Requirement | Priority | Description |
|-------------|----------|-------------|
| Calendar Monitoring | P0 | Detect upcoming meetings and trigger briefings |
| Context Synthesis | P0 | LLM generates relevant briefing content |
| Voice Output | P0 | Eleven Labs streams audio to user |
| Urgency Scoring | P0 | Only interrupt when confidence > 0.85 |
| Gentle Activation | P1 | Visual cue before speaking (pulsing orb) |

### 5.2 Conversation Mode (User Initiates)

| Requirement | Priority | Description |
|-------------|----------|-------------|
| Voice Input | P0 | Capture user speech via microphone |
| Speech-to-Text | P0 | Transcribe using Whisper API or Web Speech API |
| Push-to-Talk | P0 | Hold spacebar or click button to speak |
| Wake Word (stretch) | P2 | "Hey Jarvis" activation (browser limitations) |
| Voice Activity Detection | P1 | Auto-detect when user stops speaking |
| Conversation Memory | P0 | Maintain context within session |
| Long-term Memory | P1 | Remember key facts across sessions |

### 5.3 Voice Output (Eleven Labs)

| Requirement | Priority | Description |
|-------------|----------|-------------|
| Low-Latency Streaming | P0 | Turbo v2.5 for < 2s first byte |
| Natural Voice | P0 | Professional, warm tone (Jarvis-like) |
| Interruptible | P0 | User can cut off Jarvis mid-sentence |
| Emotion Variation | P2 | Adjust tone based on content urgency |

### 5.4 The Interface (Next.js Dashboard)

| Requirement | Priority | Description |
|-------------|----------|-------------|
| Orb Visualizer | P0 | Animated orb that reacts to voice state |
| State Indicators | P0 | Clear visual for: Idle / Listening / Thinking / Speaking |
| Transcript View | P1 | Real-time display of conversation |
| Silence Button | P0 | Immediately stop Jarvis audio |
| Settings Panel | P2 | Voice preferences, interruption thresholds |

---

## 6. Technical Architecture

### System Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                            PROACTIVE JARVIS v1.1                             │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                           NEXT.JS FRONTEND                              │ │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────────────────┐ │ │
│  │  │   Orb     │  │  Voice    │  │  Audio    │  │    Transcript         │ │ │
│  │  │ Visualizer│  │  Capture  │  │  Player   │  │    Display            │ │ │
│  │  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └───────────────────────┘ │ │
│  │        │              │              │                                   │ │
│  │        └──────────────┼──────────────┘                                   │ │
│  │                       │                                                  │ │
│  │              ┌────────┴────────┐                                         │ │
│  │              │   WebSocket     │                                         │ │
│  │              │   Connection    │                                         │ │
│  │              └────────┬────────┘                                         │ │
│  └───────────────────────┼─────────────────────────────────────────────────┘ │
│                          │                                                   │
│  ┌───────────────────────┼─────────────────────────────────────────────────┐ │
│  │                       │         NODE.JS BACKEND                         │ │
│  │              ┌────────┴────────┐                                        │ │
│  │              │  Socket.io      │                                        │ │
│  │              │  Server         │                                        │ │
│  │              └────────┬────────┘                                        │ │
│  │                       │                                                 │ │
│  │    ┌──────────────────┼──────────────────┐                              │ │
│  │    │                  │                  │                              │ │
│  │    ▼                  ▼                  ▼                              │ │
│  │ ┌──────────┐   ┌──────────────┐   ┌──────────────┐                      │ │
│  │ │ Proactive│   │ Conversation │   │   Voice      │                      │ │
│  │ │ Watcher  │   │   Manager    │   │   Pipeline   │                      │ │
│  │ │ Service  │   │              │   │              │                      │ │
│  │ └────┬─────┘   └──────┬───────┘   └──────┬───────┘                      │ │
│  │      │                │                  │                              │ │
│  │      │         ┌──────┴───────┐          │                              │ │
│  │      │         │  LLM Brain   │          │                              │ │
│  │      └────────▶│  (OpenAI /   │◀─────────┘                              │ │
│  │                │   Claude)    │                                         │ │
│  │                └──────┬───────┘                                         │ │
│  │                       │                                                 │ │
│  └───────────────────────┼─────────────────────────────────────────────────┘ │
│                          │                                                   │
│  ┌───────────────────────┼─────────────────────────────────────────────────┐ │
│  │                 EXTERNAL SERVICES                                       │ │
│  │                       │                                                 │ │
│  │    ┌──────────────────┼──────────────────┐                              │ │
│  │    │                  │                  │                              │ │
│  │    ▼                  ▼                  ▼                              │ │
│  │ ┌──────────┐   ┌──────────────┐   ┌──────────────┐                      │ │
│  │ │ Whisper  │   │  Eleven Labs │   │   Vector DB  │                      │ │
│  │ │   API    │   │     TTS      │   │  (Pinecone)  │                      │ │
│  │ │  (STT)   │   │              │   │              │                      │ │
│  │ └──────────┘   └──────────────┘   └──────────────┘                      │ │
│  │                                                                         │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Voice Pipeline (Conversation Flow)

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│  User   │    │ Browser │    │ Whisper │    │   LLM   │    │ Eleven  │
│ Speaks  │───▶│ Captures│───▶│   API   │───▶│  Brain  │───▶│  Labs   │
│         │    │  Audio  │    │  (STT)  │    │         │    │  (TTS)  │
└─────────┘    └─────────┘    └─────────┘    └─────────┘    └────┬────┘
                                                                 │
┌─────────┐    ┌─────────┐                                       │
│  User   │◀───│ Browser │◀──────────────────────────────────────┘
│ Hears   │    │  Plays  │         (Streamed Audio)
└─────────┘    └─────────┘
```

### Technology Stack

| Layer | Technology | Justification |
|-------|------------|---------------|
| Frontend | Next.js 14 (App Router) | React + SSR + API Routes |
| Styling | Tailwind CSS + Framer Motion | Rapid UI + smooth animations |
| Real-time | Socket.io | Bi-directional WebSocket |
| Backend | Node.js | Event-driven, background tasks |
| LLM | OpenAI GPT-4 / Claude | Conversation + context synthesis |
| Speech-to-Text | OpenAI Whisper API | Best accuracy, handles accents |
| Text-to-Speech | Eleven Labs Turbo v2.5 | Lowest latency, best quality |
| Vector DB | Pinecone (optional) | Long-term memory retrieval |

---

## 7. User Interaction States

### State Machine

```
                    ┌─────────────────────┐
                    │                     │
                    ▼                     │
              ┌──────────┐                │
              │   IDLE   │────────────────┤
              │  (Orb:   │   Proactive    │
              │  gentle  │   trigger      │
              │  pulse)  │                │
              └────┬─────┘                │
                   │                      │
          User     │                      │
          speaks   │                      │
                   ▼                      │
              ┌──────────┐                │
              │LISTENING │                │
              │  (Orb:   │                │
              │  bright, │                │
              │ reactive)│                │
              └────┬─────┘                │
                   │                      │
          Speech   │                      │
          ends     │                      │
                   ▼                      │
              ┌──────────┐                │
              │ THINKING │                │
              │  (Orb:   │                │
              │ rotating)│                │
              └────┬─────┘                │
                   │                      │
          Response │                      │
          ready    │                      │
                   ▼                      │
              ┌──────────┐                │
              │ SPEAKING │────────────────┘
              │  (Orb:   │   Audio ends
              │waveform) │   or silenced
              └──────────┘
```

### Visual States

| State | Orb Appearance | Audio | User Action |
|-------|----------------|-------|-------------|
| Idle | Soft blue pulse | Silent | Can speak or wait |
| Listening | Bright blue, reactive to voice | Mic active | Speaking |
| Thinking | Gold/amber, rotating | Silent | Waiting |
| Speaking | Waveform animation | Jarvis voice | Can interrupt |

---

## 8. Conversation Examples

### Example 1: Proactive → Conversation Flow

```
[PROACTIVE TRIGGER - 15 min before meeting]

JARVIS: "You have a sync with the engineering team in 15 minutes.
        I noticed the deployment pipeline has been failing since
        this morning — you may want to address that first."

USER:   "What's causing the failure?"

JARVIS: "The error logs show a dependency conflict in the auth
        module. Specifically, the jsonwebtoken package was updated
        to v9 but your code expects v8 signatures. Shall I show
        you the relevant error?"

USER:   "Can you draft a quick Slack message to the team about it?"

JARVIS: "Done. Here's what I've drafted: 'Heads up team — the
        pipeline failure is due to a JWT version mismatch. I'll
        have a fix ready before our sync.' Want me to send it?"

USER:   "Send it."

JARVIS: "Sent to #engineering. Anything else before your meeting?"

USER:   "No, thanks Jarvis."

JARVIS: "Good luck with the sync."
```

### Example 2: Pure Conversation Mode

```
USER:   "Jarvis, what's my schedule look like tomorrow?"

JARVIS: "Tomorrow you have four meetings. Starting at 9am with
        your standup, then a product review at 11, lunch is free,
        and you have back-to-back calls from 2 to 5pm. Your
        heaviest block is the afternoon."

USER:   "Move the product review to Thursday if possible."

JARVIS: "Checking availability... Thursday at 11am works for all
        participants. Should I send the calendar update?"

USER:   "Yes."

JARVIS: "Done. The product review is now Thursday at 11am. Your
        tomorrow morning just got lighter."
```

---

## 9. Demo Scenario (Hackathon Presentation)

### The "Wow Moment" — Two Acts

**ACT 1: Proactive Intelligence**

*Presenter is explaining the architecture. Dashboard shows idle state.*

**T-0:15** — *Without any input*, orb pulses gold. Jarvis speaks:

> "Excuse me. You have a board presentation in 10 minutes. I noticed
> you haven't opened the investor deck that Maria shared. The key
> number they'll ask about: ARR grew 140% year-over-year."

*Presenter pauses, then addresses the audience:*

> "I didn't ask for that. Jarvis decided it was important enough to
> interrupt me."

**ACT 2: Natural Conversation**

*Presenter holds spacebar (or clicks mic button):*

> "Jarvis, what else should I know about this meeting?"

*Jarvis responds:*

> "David from ops mentioned concerns about Q4 hiring in yesterday's
> Slack thread. He's likely to bring it up. Also, the last board
> meeting ran 20 minutes over — you may want to keep answers concise."

*Presenter:*

> "Thanks, Jarvis."

*Jarvis:*

> "Good luck in there."

### Why This Wins

| Criterion | Weight | How Jarvis Dominates |
|-----------|--------|----------------------|
| **Innovation** | 40% | Only voice-first, proactive + conversational assistant |
| **Impact** | 40% | Solves meeting prep AND enables hands-free productivity |
| **Presentation** | 20% | Live two-way conversation is unforgettable theater |

---

## 10. Implementation Phases

### Phase 1: Foundation (Hours 1-6)
- [ ] Next.js project setup with Tailwind + Framer Motion
- [ ] Create orb visualizer component with state animations
- [ ] Set up Node.js backend with Socket.io
- [ ] Establish WebSocket connection between frontend/backend
- [ ] Basic audio playback infrastructure

### Phase 2: Voice Output — Proactive Mode (Hours 7-12)
- [ ] Integrate Eleven Labs API with streaming
- [ ] Create mock data sources (calendar, tasks, documents)
- [ ] Implement LLM briefing generation
- [ ] Build proactive watcher with urgency scoring
- [ ] Connect proactive triggers to voice output

### Phase 3: Voice Input — Conversation Mode (Hours 13-18)
- [ ] Implement microphone capture (MediaRecorder API)
- [ ] Integrate Whisper API for speech-to-text
- [ ] Build push-to-talk UI (spacebar + button)
- [ ] Implement voice activity detection (silence detection)
- [ ] Create conversation manager with context memory

### Phase 4: Integration & Polish (Hours 19-24)
- [ ] Seamless transition between proactive and conversation modes
- [ ] Conversation transcript display
- [ ] Demo scenario with timed triggers
- [ ] Fallback handling (API failures, mic permissions)
- [ ] UI polish and final animations
- [ ] Practice presentation

---

## 11. API Specifications

### WebSocket Events

```typescript
// Client → Server
interface ClientEvents {
  'voice:start': {};                    // User started speaking
  'voice:audio': { chunk: ArrayBuffer }; // Audio data chunk
  'voice:end': {};                      // User stopped speaking
  'jarvis:silence': {};                 // User wants Jarvis to stop
}

// Server → Client
interface ServerEvents {
  'jarvis:thinking': {};                        // Processing user input
  'jarvis:speaking': { text: string };          // Jarvis response text
  'jarvis:audio': { chunk: ArrayBuffer };       // Audio stream chunk
  'jarvis:done': {};                            // Jarvis finished speaking
  'proactive:alert': { briefing: Briefing };    // Proactive notification
}
```

### REST Endpoints

```
POST /api/voice/transcribe    → Whisper API transcription
POST /api/voice/synthesize    → Eleven Labs TTS
POST /api/chat/message        → LLM conversation turn
GET  /api/context/current     → Get current user context
POST /api/context/sync        → Update mock data
```

### Data Models

```typescript
interface Briefing {
  id: string;
  type: 'proactive' | 'response';
  text: string;
  audioUrl?: string;
  context: {
    trigger: string;           // What caused this briefing
    relatedEvents: string[];   // Calendar events
    relatedDocs: string[];     // Documents mentioned
  };
  timestamp: Date;
}

interface ConversationTurn {
  id: string;
  role: 'user' | 'jarvis';
  text: string;
  audioUrl?: string;
  timestamp: Date;
}

interface ConversationSession {
  id: string;
  turns: ConversationTurn[];
  context: {
    // Accumulated context from conversation
    mentionedTopics: string[];
    pendingActions: string[];
  };
  startedAt: Date;
  lastActivityAt: Date;
}
```

---

## 12. Eleven Labs Configuration

```typescript
const voiceConfig = {
  voice_id: "pNInz6obpgDQGcFmaJgB", // "Adam" - professional male
  model_id: "eleven_turbo_v2_5",     // Lowest latency
  output_format: "mp3_44100_128",
  voice_settings: {
    stability: 0.5,           // Balance consistency/expressiveness
    similarity_boost: 0.75,   // Stay close to base voice
    style: 0.3,               // Subtle style variation
    use_speaker_boost: true   // Enhanced clarity
  }
};

// Streaming endpoint for real-time audio
const streamUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voice_id}/stream`;
```

---

## 13. LLM System Prompts

### Proactive Briefing Prompt

```
You are Jarvis, a proactive AI assistant for a busy professional.
Your job is to deliver timely briefings that help the user stay ahead.

PERSONALITY:
- Warm but professional (like a trusted chief of staff)
- Concise — aim for 30-60 seconds of speech
- Confident but not arrogant
- Occasionally subtle dry humor when appropriate

BRIEFING STRUCTURE:
1. Attention-getter (based on urgency)
2. Core information (what they need to know)
3. Key insight (what's not obvious)
4. Recommendation (if applicable)

CONTEXT PROVIDED:
{calendar_events}
{tasks}
{unread_documents}
{recent_communications}

Generate a proactive briefing. Be specific — use names, numbers, dates.
```

### Conversation Prompt

```
You are Jarvis, a voice-first AI assistant. You are having a real-time
conversation with your user.

PERSONALITY:
- Natural and conversational (not robotic)
- Remembers what was discussed earlier in this conversation
- Asks clarifying questions when needed
- Can express appropriate emotions (concern, encouragement, humor)

CONVERSATION HISTORY:
{conversation_turns}

CURRENT USER CONTEXT:
{calendar_events}
{tasks}
{recent_activity}

USER JUST SAID: {user_input}

Respond naturally. Keep responses concise (1-3 sentences for simple
queries, longer for complex ones). If the user's request is ambiguous,
ask for clarification.
```

---

## 14. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Eleven Labs latency spikes | Medium | High | Pre-cache demo briefings; have fallback audio |
| Whisper transcription errors | Medium | Medium | Display transcript for correction; retry logic |
| Browser mic permission denied | Low | Critical | Clear permission flow; graceful degradation |
| WebSocket disconnection | Low | High | Auto-reconnect; SSE fallback |
| Demo API rate limits | Low | Critical | Cache responses; have backup recordings |

---

## 15. Success Metrics

### Demo Day Goals

| Metric | Target |
|--------|--------|
| Time to first audio (TTS) | < 2 seconds |
| Time to transcription (STT) | < 1.5 seconds |
| Conversation round-trip | < 4 seconds |
| Demo runs without failure | 100% |
| Audience "wow" reactions | ≥ 3 |

### Judging Criteria Alignment

| Criterion | Weight | Score Strategy |
|-----------|--------|----------------|
| Innovation | 40% | Only proactive + conversational voice AI |
| Impact | 40% | Universal productivity pain point solved |
| Presentation | 20% | Live unprompted voice + conversation demo |

---

## 16. Out of Scope (V1 / Hackathon)

- Real calendar/email integration (using mock data)
- "Hey Jarvis" wake word (requires always-on listening)
- Mobile app
- Multi-user / authentication
- Custom voice cloning
- Task execution (actually sending emails, etc.)

---

## 17. Future Roadmap (Post-Hackathon)

| Version | Features |
|---------|----------|
| V1.1 | Real Google Calendar + Gmail integration |
| V1.2 | Wake word detection ("Hey Jarvis") |
| V1.3 | Action execution (send messages, create events) |
| V2.0 | Multi-modal (screen sharing, visual context) |
| V2.1 | Mobile companion app |

---

## 18. Appendix: Competitor Analysis

| Product | Proactive | Voice In | Voice Out | Conversational |
|---------|-----------|----------|-----------|----------------|
| ChatGPT | ❌ | ✅ (mobile) | ✅ (mobile) | ✅ |
| Siri | ❌ | ✅ | ✅ | Limited |
| Alexa | Limited | ✅ | ✅ | Limited |
| Google Assistant | Limited | ✅ | ✅ | Limited |
| **Proactive Jarvis** | ✅ | ✅ | ✅ | ✅ |

**Key Differentiator:** No existing product combines proactive, unprompted
intelligence with natural two-way voice conversation in a web interface.

---

## 19. Sign-Off

| Role | Name | Date |
|------|------|------|
| Product Owner | Kushagra | 2026-01-31 |
| Lead Developer | Kushagra | 2026-01-31 |

---

*"The best assistant speaks before you ask — and listens when you do."*
