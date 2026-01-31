import {
  generateWithKimi,
  generateSimpleKimiResponse,
  type KimiMessage,
} from './kimi.client.js';
import {
  JARVIS_SYSTEM_PROMPT,
  buildBriefingPrompt,
} from './prompts/index.js';
import { ragService } from '../rag/index.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';
import type { CalendarEvent, Task, LLMMessage } from '../../types/index.js';

// Helper to add days to a date
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

class LLMService {
  private conversationHistory: KimiMessage[] = [];

  async generateResponse(
    userMessage: string,
    _context?: { calendar: CalendarEvent[]; tasks: Task[] }
  ): Promise<string> {
    try {
      logger.info('Generating LLM response', { messageLength: userMessage.length });

      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: userMessage,
      });

      // Query RAG for relevant context
      const ragResults = await ragService.query({
        query: userMessage,
        sourceTypes: ['calendar', 'task', 'document'],
        dateRange: {
          from: new Date(),
          to: addDays(new Date(), 7),
        },
        topK: 3,
      });

      // Build system prompt with RAG context
      let systemPrompt = JARVIS_SYSTEM_PROMPT;
      const ragContext = ragService.buildContextPrompt(ragResults);
      if (ragContext) {
        systemPrompt = `${JARVIS_SYSTEM_PROMPT}\n\n${ragContext}`;
      }

      // Generate response with Kimi K2.5
      const response = await generateWithKimi(
        this.conversationHistory,
        systemPrompt,
        { temperature: 0.6, maxTokens: 500 }
      );

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: response,
      });

      // Keep history manageable (last 20 turns)
      if (this.conversationHistory.length > 40) {
        this.conversationHistory = this.conversationHistory.slice(-40);
      }

      logger.info('LLM response generated', {
        responseLength: response.length,
        ragResultCount: ragResults.length,
      });
      return response;
    } catch (error) {
      logger.error('LLM response generation failed', { error });
      throw ApiError.internal('Failed to generate response');
    }
  }

  async generateBriefing(
    event: CalendarEvent | null,
    tasks: Task[],
    urgency: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<string> {
    try {
      logger.info('Generating proactive briefing', { urgency });

      const prompt = `${JARVIS_SYSTEM_PROMPT}\n\n${buildBriefingPrompt(event, tasks, urgency)}`;
      const response = await generateSimpleKimiResponse(prompt);

      logger.info('Briefing generated', { responseLength: response.length });
      return response;
    } catch (error) {
      logger.error('Briefing generation failed', { error });
      throw ApiError.internal('Failed to generate briefing');
    }
  }

  clearHistory(): void {
    this.conversationHistory = [];
    logger.info('Conversation history cleared');
  }

  getHistory(): LLMMessage[] {
    return this.conversationHistory.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }));
  }
}

export const llmService = new LLMService();
