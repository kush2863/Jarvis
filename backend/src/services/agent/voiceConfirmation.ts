import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import type { ConfirmationRequest } from '../../types/index.js';

// ============================================================================
// Voice Confirmation Service
// ============================================================================

/**
 * Confirmation timeout in milliseconds (30 seconds)
 */
const CONFIRMATION_TIMEOUT_MS = 30000;

class VoiceConfirmationService {
  private pendingConfirmations: Map<string, ConfirmationRequest> = new Map();
  private confirmPhrases: string[];
  private rejectPhrases: string[];

  constructor() {
    this.confirmPhrases = env.VOICE_CONFIRM_PHRASES.split(',').map((p) =>
      p.trim().toLowerCase()
    );
    this.rejectPhrases = env.VOICE_REJECT_PHRASES.split(',').map((p) =>
      p.trim().toLowerCase()
    );

    logger.debug('Voice confirmation initialized', {
      confirmPhrases: this.confirmPhrases,
      rejectPhrases: this.rejectPhrases,
    });
  }

  /**
   * Create a new confirmation request
   */
  createConfirmation(
    id: string,
    toolSlug: string,
    toolName: string,
    action: string,
    spokenPrompt: string
  ): ConfirmationRequest {
    const now = new Date();

    const request: ConfirmationRequest = {
      id,
      toolSlug,
      toolName,
      action,
      spokenPrompt,
      status: 'pending',
      createdAt: now,
      expiresAt: new Date(now.getTime() + CONFIRMATION_TIMEOUT_MS),
    };

    this.pendingConfirmations.set(id, request);

    logger.info('Confirmation request created', {
      id,
      toolSlug,
      expiresAt: request.expiresAt,
    });

    // Set timeout to expire the confirmation
    setTimeout(() => {
      this.expireConfirmation(id);
    }, CONFIRMATION_TIMEOUT_MS);

    return request;
  }

  /**
   * Get pending confirmation by ID
   */
  getConfirmation(id: string): ConfirmationRequest | undefined {
    return this.pendingConfirmations.get(id);
  }

  /**
   * Get the most recent pending confirmation
   */
  getMostRecentPending(): ConfirmationRequest | undefined {
    for (const [, request] of this.pendingConfirmations) {
      if (request.status === 'pending') {
        return request;
      }
    }
    return undefined;
  }

  /**
   * Parse user response to extract confirmation intent
   */
  parseResponse(transcript: string): 'confirmed' | 'rejected' | 'unknown' {
    const normalized = transcript.toLowerCase().trim();

    // Check for confirmation phrases
    for (const phrase of this.confirmPhrases) {
      if (normalized.includes(phrase)) {
        logger.debug('Confirmation detected', { transcript, phrase });
        return 'confirmed';
      }
    }

    // Check for rejection phrases
    for (const phrase of this.rejectPhrases) {
      if (normalized.includes(phrase)) {
        logger.debug('Rejection detected', { transcript, phrase });
        return 'rejected';
      }
    }

    logger.debug('Unknown confirmation response', { transcript });
    return 'unknown';
  }

  /**
   * Process a user response for the most recent pending confirmation
   */
  processResponse(transcript: string): {
    confirmation: ConfirmationRequest | undefined;
    result: 'confirmed' | 'rejected' | 'unknown' | 'no_pending';
  } {
    const pending = this.getMostRecentPending();

    if (!pending) {
      return { confirmation: undefined, result: 'no_pending' };
    }

    const result = this.parseResponse(transcript);

    if (result === 'confirmed') {
      pending.status = 'confirmed';
      this.pendingConfirmations.delete(pending.id);
      logger.info('Confirmation approved', { id: pending.id });
    } else if (result === 'rejected') {
      pending.status = 'rejected';
      this.pendingConfirmations.delete(pending.id);
      logger.info('Confirmation rejected', { id: pending.id });
    }
    // 'unknown' keeps the confirmation pending

    return { confirmation: pending, result };
  }

  /**
   * Manually confirm a request
   */
  confirm(id: string): boolean {
    const request = this.pendingConfirmations.get(id);
    if (!request || request.status !== 'pending') {
      return false;
    }

    request.status = 'confirmed';
    this.pendingConfirmations.delete(id);
    logger.info('Confirmation manually approved', { id });
    return true;
  }

  /**
   * Manually reject a request
   */
  reject(id: string): boolean {
    const request = this.pendingConfirmations.get(id);
    if (!request || request.status !== 'pending') {
      return false;
    }

    request.status = 'rejected';
    this.pendingConfirmations.delete(id);
    logger.info('Confirmation manually rejected', { id });
    return true;
  }

  /**
   * Expire a confirmation request
   */
  private expireConfirmation(id: string): void {
    const request = this.pendingConfirmations.get(id);
    if (request && request.status === 'pending') {
      request.status = 'expired';
      this.pendingConfirmations.delete(id);
      logger.info('Confirmation expired', { id });
    }
  }

  /**
   * Check if there are any pending confirmations
   */
  hasPending(): boolean {
    for (const [, request] of this.pendingConfirmations) {
      if (request.status === 'pending') {
        return true;
      }
    }
    return false;
  }

  /**
   * Clear all pending confirmations
   */
  clearAll(): void {
    this.pendingConfirmations.clear();
    logger.debug('All pending confirmations cleared');
  }

  /**
   * Get status
   */
  getStatus(): { pendingCount: number } {
    let pendingCount = 0;
    for (const [, request] of this.pendingConfirmations) {
      if (request.status === 'pending') {
        pendingCount++;
      }
    }
    return { pendingCount };
  }
}

// Export singleton instance
export const voiceConfirmationService = new VoiceConfirmationService();
