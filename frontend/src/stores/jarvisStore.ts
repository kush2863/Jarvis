import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { JarvisState, Briefing, ConversationTurn } from '@/types';

interface JarvisStoreState {
  state: JarvisState;
  currentBriefing: Briefing | null;
  isAudioPlaying: boolean;
  audioLevel: number;
  volume: number;
  isMuted: boolean;
  isRecording: boolean;
  transcript: ConversationTurn[];
  isConnected: boolean;
}

interface JarvisStoreActions {
  setState: (state: JarvisState) => void;
  setBriefing: (briefing: Briefing | null) => void;
  setAudioPlaying: (playing: boolean) => void;
  setAudioLevel: (level: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setRecording: (recording: boolean) => void;
  addTranscriptTurn: (turn: ConversationTurn) => void;
  clearTranscript: () => void;
  setConnected: (connected: boolean) => void;
  silence: () => void;
  reset: () => void;
}

type JarvisStore = JarvisStoreState & JarvisStoreActions;

const initialState: JarvisStoreState = {
  state: 'idle',
  currentBriefing: null,
  isAudioPlaying: false,
  audioLevel: 0,
  volume: 0.8,
  isMuted: false,
  isRecording: false,
  transcript: [],
  isConnected: false,
};

export const useJarvisStore = create<JarvisStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialState,

      setState: (state) => set({ state }, false, 'jarvis/setState'),

      setBriefing: (briefing) =>
        set({ currentBriefing: briefing }, false, 'jarvis/setBriefing'),

      setAudioPlaying: (playing) =>
        set({ isAudioPlaying: playing }, false, 'jarvis/setAudioPlaying'),

      setAudioLevel: (level) =>
        set({ audioLevel: Math.max(0, Math.min(1, level)) }, false, 'jarvis/setAudioLevel'),

      setVolume: (volume) =>
        set({ volume: Math.max(0, Math.min(1, volume)) }, false, 'jarvis/setVolume'),

      toggleMute: () => set({ isMuted: !get().isMuted }, false, 'jarvis/toggleMute'),

      setRecording: (recording) =>
        set({ isRecording: recording }, false, 'jarvis/setRecording'),

      addTranscriptTurn: (turn) =>
        set(
          { transcript: [...get().transcript, turn] },
          false,
          'jarvis/addTranscriptTurn'
        ),

      clearTranscript: () => set({ transcript: [] }, false, 'jarvis/clearTranscript'),

      setConnected: (connected) =>
        set({ isConnected: connected }, false, 'jarvis/setConnected'),

      silence: () =>
        set(
          {
            isAudioPlaying: false,
            state: 'idle',
            currentBriefing: null,
            audioLevel: 0,
          },
          false,
          'jarvis/silence'
        ),

      reset: () => set(initialState, false, 'jarvis/reset'),
    })),
    { name: 'jarvis-store' }
  )
);

// Selectors
export const selectJarvisState = (state: JarvisStore) => state.state;
export const selectIsAudioPlaying = (state: JarvisStore) => state.isAudioPlaying;
export const selectAudioLevel = (state: JarvisStore) => state.audioLevel;
export const selectCurrentBriefing = (state: JarvisStore) => state.currentBriefing;
export const selectVolume = (state: JarvisStore) => state.volume;
export const selectIsMuted = (state: JarvisStore) => state.isMuted;
export const selectEffectiveVolume = (state: JarvisStore) =>
  state.isMuted ? 0 : state.volume;
export const selectIsRecording = (state: JarvisStore) => state.isRecording;
export const selectTranscript = (state: JarvisStore) => state.transcript;
export const selectIsConnected = (state: JarvisStore) => state.isConnected;
