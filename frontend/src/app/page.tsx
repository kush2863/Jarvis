'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AmbientBackground } from '@/components/features/background';
import { JarvisOrb } from '@/components/features/jarvis-orb';
import { VoiceInput } from '@/components/features/voice-input';
import { TranscriptPanel } from '@/components/features/transcript';
import { SilenceButton, StatusIndicator } from '@/components/features/controls';
import { ToolExecutionPanel, AwaitingConfirmation } from '@/components/features/tools';
import { GlassCard } from '@/components/ui';
import { useJarvisStore, selectJarvisState, selectAudioLevel, useToolStore, selectPendingConfirmation } from '@/stores';

export default function Home() {
  const jarvisState = useJarvisStore(selectJarvisState);
  const audioLevel = useJarvisStore(selectAudioLevel);
  const pendingConfirmation = useToolStore(selectPendingConfirmation);
  const [showTranscript, setShowTranscript] = useState(true);

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      {/* Ambient background with particles */}
      <AmbientBackground />

      {/* Voice input handler */}
      <VoiceInput enabled={true} />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen">
        {/* Logo/Title */}
        <div className="absolute top-6 left-6">
          <h1 className="text-2xl font-bold gradient-text tracking-wide">JARVIS</h1>
          <p className="text-xs text-white/40 mt-1">Proactive AI Assistant</p>
        </div>

        {/* Status indicator */}
        <StatusIndicator />

        {/* Central Orb */}
        <JarvisOrb state={jarvisState} audioLevel={audioLevel} size="xl" />

        {/* Transcript toggle */}
        <button
          onClick={() => setShowTranscript(!showTranscript)}
          className="fixed top-6 right-32 px-3 py-1.5 bg-white/5 hover:bg-white/10
                     border border-white/10 rounded-lg text-white/50 text-xs
                     transition-colors"
        >
          {showTranscript ? 'Hide' : 'Show'} Transcript
        </button>

        {/* Transcript panel */}
        <TranscriptPanel isOpen={showTranscript} />

        {/* Silence button (appears when speaking) */}
        <SilenceButton />

        {/* Tool execution panel */}
        <ToolExecutionPanel />

        {/* Awaiting confirmation overlay */}
        <AnimatePresence>
          {pendingConfirmation && (
            <AwaitingConfirmation confirmation={pendingConfirmation} />
          )}
        </AnimatePresence>

        {/* Instructions */}
        <GlassCard className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <kbd className="px-2 py-1 bg-white/10 rounded text-xs text-white/60 font-mono">
                Space
              </kbd>
              <span className="text-xs text-white/40">Hold to talk</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <kbd className="px-2 py-1 bg-white/10 rounded text-xs text-white/60 font-mono">
                Esc
              </kbd>
              <span className="text-xs text-white/40">Silence Jarvis</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
