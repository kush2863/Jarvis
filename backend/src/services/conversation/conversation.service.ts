import { v4 as uuidv4 } from 'crypto';
import { logger } from '../../utils/logger.js';
import type { Conversation, ConversationTurn } from '../../types/index.js';

class ConversationService {
  private conversations: Map<string, Conversation> = new Map();
  private activeConversationId: string | null = null;

  startConversation(): Conversation {
    const conversation: Conversation = {
      id: crypto.randomUUID(),
      turns: [],
      startedAt: new Date(),
      lastActivity: new Date(),
    };

    this.conversations.set(conversation.id, conversation);
    this.activeConversationId = conversation.id;

    logger.info('Started new conversation', { conversationId: conversation.id });
    return conversation;
  }

  addTurn(
    conversationId: string,
    role: 'user' | 'jarvis',
    text: string
  ): ConversationTurn {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    const turn: ConversationTurn = {
      id: crypto.randomUUID(),
      role,
      text,
      timestamp: new Date(),
    };

    conversation.turns.push(turn);
    conversation.lastActivity = new Date();

    logger.debug('Added conversation turn', {
      conversationId,
      role,
      turnId: turn.id,
    });

    return turn;
  }

  getConversation(conversationId: string): Conversation | undefined {
    return this.conversations.get(conversationId);
  }

  getActiveConversation(): Conversation | null {
    if (!this.activeConversationId) {
      return null;
    }
    return this.conversations.get(this.activeConversationId) || null;
  }

  getOrCreateActiveConversation(): Conversation {
    const active = this.getActiveConversation();
    if (active) {
      return active;
    }
    return this.startConversation();
  }

  getRecentTurns(conversationId: string, count: number = 10): ConversationTurn[] {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      return [];
    }
    return conversation.turns.slice(-count);
  }

  endConversation(conversationId: string): void {
    if (this.activeConversationId === conversationId) {
      this.activeConversationId = null;
    }
    // Keep conversation in memory for now (could persist to DB later)
    logger.info('Ended conversation', { conversationId });
  }

  clearAll(): void {
    this.conversations.clear();
    this.activeConversationId = null;
    logger.info('Cleared all conversations');
  }
}

export const conversationService = new ConversationService();
