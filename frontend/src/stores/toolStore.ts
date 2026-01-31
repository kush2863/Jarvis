import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { ToolInfo, ToolExecution, ConfirmationRequest } from '@/types';

// ============================================================================
// Types
// ============================================================================

interface ToolStoreState {
  // Available tools
  availableTools: ToolInfo[];

  // Active executions
  executions: ToolExecution[];

  // Pending confirmation
  pendingConfirmation: ConfirmationRequest | null;

  // UI state
  isPanelOpen: boolean;
}

interface ToolStoreActions {
  // Tool management
  setAvailableTools: (tools: ToolInfo[]) => void;

  // Execution tracking
  addExecution: (execution: ToolExecution) => void;
  updateExecution: (id: string, updates: Partial<ToolExecution>) => void;
  clearExecutions: () => void;

  // Confirmation flow
  setPendingConfirmation: (confirmation: ConfirmationRequest | null) => void;
  clearPendingConfirmation: () => void;

  // UI
  togglePanel: () => void;
  openPanel: () => void;
  closePanel: () => void;

  // Reset
  reset: () => void;
}

type ToolStore = ToolStoreState & ToolStoreActions;

// ============================================================================
// Initial State
// ============================================================================

const initialState: ToolStoreState = {
  availableTools: [],
  executions: [],
  pendingConfirmation: null,
  isPanelOpen: false,
};

// ============================================================================
// Store
// ============================================================================

export const useToolStore = create<ToolStore>()(
  devtools(
    subscribeWithSelector((set) => ({
      ...initialState,

      setAvailableTools: (tools) =>
        set({ availableTools: tools }, false, 'tool/setAvailableTools'),

      addExecution: (execution) =>
        set(
          (state) => ({
            executions: [execution, ...state.executions].slice(0, 20), // Keep last 20
            isPanelOpen: true, // Auto-open panel when tool executes
          }),
          false,
          'tool/addExecution'
        ),

      updateExecution: (id, updates) =>
        set(
          (state) => ({
            executions: state.executions.map((e) =>
              e.id === id ? { ...e, ...updates } : e
            ),
          }),
          false,
          'tool/updateExecution'
        ),

      clearExecutions: () => set({ executions: [] }, false, 'tool/clearExecutions'),

      setPendingConfirmation: (confirmation) =>
        set({ pendingConfirmation: confirmation }, false, 'tool/setPendingConfirmation'),

      clearPendingConfirmation: () =>
        set({ pendingConfirmation: null }, false, 'tool/clearPendingConfirmation'),

      togglePanel: () =>
        set((state) => ({ isPanelOpen: !state.isPanelOpen }), false, 'tool/togglePanel'),

      openPanel: () => set({ isPanelOpen: true }, false, 'tool/openPanel'),

      closePanel: () => set({ isPanelOpen: false }, false, 'tool/closePanel'),

      reset: () => set(initialState, false, 'tool/reset'),
    })),
    { name: 'tool-store' }
  )
);

// ============================================================================
// Selectors
// ============================================================================

export const selectAvailableTools = (state: ToolStore) => state.availableTools;
export const selectExecutions = (state: ToolStore) => state.executions;
export const selectPendingConfirmation = (state: ToolStore) => state.pendingConfirmation;
export const selectIsPanelOpen = (state: ToolStore) => state.isPanelOpen;
export const selectHasActiveExecution = (state: ToolStore) =>
  state.executions.some((e) => e.status === 'executing' || e.status === 'awaiting_confirmation');
export const selectRecentExecutions = (state: ToolStore) => state.executions.slice(0, 5);
