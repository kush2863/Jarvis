import { GoogleGenerativeAI, SchemaType, type Content, type FunctionCall, type FunctionDeclarationsTool } from '@google/generative-ai';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { toolRouterService } from '../composio/index.js';
import { voiceConfirmationService } from './voiceConfirmation.js';
import {
  AGENT_SYSTEM_PROMPT,
  buildToolResultPrompt,
  buildToolsDescription,
  buildConversationContext,
} from '../llm/prompts/index.js';
import type {
  ToolCall,
  GeminiFunctionDeclaration,
  ConfirmationRequest,
  CalendarEvent,
  Task,
} from '../../types/index.js';

// ============================================================================
// Types
// ============================================================================

interface AgentContext {
  calendar?: CalendarEvent[];
  tasks?: Task[];
}

// AgentResponse interface removed - using AgentLoopResult instead

interface AgentLoopResult {
  finalResponse: string;
  iterations: number;
  toolsExecuted: string[];
  pendingConfirmation?: ConfirmationRequest;
}

// ============================================================================
// Agent Service
// ============================================================================

class AgentService {
  private genAI: GoogleGenerativeAI;
  private conversationHistory: Content[] = [];
  private userId: string;
  private tools: GeminiFunctionDeclaration[] = [];
  private toolsInitialized = false;

  constructor() {
    this.genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    this.userId = env.DEFAULT_USER_ID;
  }

  /**
   * Initialize tools for the agent
   */
  async initializeTools(): Promise<void> {
    if (this.toolsInitialized) return;

    try {
      await toolRouterService.initialize();
      this.tools = await toolRouterService.getGeminiFunctions(this.userId);
      this.toolsInitialized = true;

      logger.info('Agent tools initialized', { toolCount: this.tools.length });
    } catch (error) {
      logger.error('Failed to initialize agent tools', { error });
      // Continue without tools - graceful degradation
      this.toolsInitialized = true;
    }
  }

  /**
   * Main agentic loop - processes user input and executes tools as needed
   */
  async processMessage(
    userMessage: string,
    context?: AgentContext,
    onToolExecuting?: (toolName: string, action: string) => void,
    onToolResult?: (toolName: string, success: boolean, summary: string) => void
  ): Promise<AgentLoopResult> {
    await this.initializeTools();

    const maxIterations = env.TOOL_MAX_ITERATIONS;
    let iterations = 0;
    const toolsExecuted: string[] = [];

    // Check if this is a confirmation response
    if (voiceConfirmationService.hasPending()) {
      const confirmResult = voiceConfirmationService.processResponse(userMessage);

      if (confirmResult.result === 'confirmed' && confirmResult.confirmation) {
        // User confirmed - execute the pending tool
        logger.info('User confirmed tool execution', {
          tool: confirmResult.confirmation.toolSlug,
        });

        // Resume tool execution (handled below)
      } else if (confirmResult.result === 'rejected' && confirmResult.confirmation) {
        // User rejected
        return {
          finalResponse: "Understood, I won't proceed with that action.",
          iterations: 0,
          toolsExecuted: [],
        };
      } else if (confirmResult.result === 'unknown') {
        // Unclear response
        return {
          finalResponse:
            "I didn't catch that. Could you say yes to proceed, or no to cancel?",
          iterations: 0,
          toolsExecuted: [],
          pendingConfirmation: confirmResult.confirmation,
        };
      }
    }

    // Build system prompt with context
    let systemPrompt = AGENT_SYSTEM_PROMPT;

    if (context) {
      const contextStr = buildConversationContext(
        context.calendar || [],
        context.tasks || []
      );
      systemPrompt = `${AGENT_SYSTEM_PROMPT}\n\n${contextStr}`;
    }

    if (this.tools.length > 0) {
      systemPrompt = `${systemPrompt}\n\n${buildToolsDescription(this.tools)}`;
    }

    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    // Build tools configuration for Gemini
    const toolsConfig: FunctionDeclarationsTool[] | undefined = this.tools.length > 0
      ? [{
          functionDeclarations: this.tools.map((t) => ({
            name: t.name,
            description: t.description,
            parameters: {
              type: SchemaType.OBJECT,
              properties: t.parameters.properties as Record<string, { type: SchemaType }>,
              required: t.parameters.required,
            },
          })),
        }]
      : undefined;

    // Create model with function calling
    const model = this.genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      },
      tools: toolsConfig,
    });

    // Start chat with history
    const chat = model.startChat({
      history: this.conversationHistory.slice(0, -1),
    });

    // Initial message
    let currentMessage = `${systemPrompt}\n\nUser: ${userMessage}`;
    let finalResponse = '';

    // Agentic loop
    while (iterations < maxIterations) {
      iterations++;

      logger.debug('Agent iteration', { iteration: iterations });

      try {
        const result = await chat.sendMessage(currentMessage);
        const response = result.response;

        // Check for function calls
        const functionCalls = this.extractFunctionCalls(response);

        if (functionCalls.length === 0) {
          // No function calls - this is the final response
          finalResponse = response.text();
          break;
        }

        // Process function calls
        for (const call of functionCalls) {
          const toolCall: ToolCall = {
            id: `${call.name}_${Date.now()}`,
            name: call.name,
            arguments: call.args as Record<string, unknown>,
          };

          // Check if confirmation is required
          if (toolRouterService.requiresConfirmation(call.name)) {
            const prompt = toolRouterService.generateConfirmationPrompt(
              call.name,
              call.args as Record<string, unknown>
            );

            const confirmation = voiceConfirmationService.createConfirmation(
              toolCall.id,
              call.name,
              this.formatToolName(call.name),
              this.extractAction(call.name),
              prompt
            );

            // Add partial response to history
            this.conversationHistory.push({
              role: 'model',
              parts: [{ text: prompt }],
            });

            return {
              finalResponse: prompt,
              iterations,
              toolsExecuted,
              pendingConfirmation: confirmation,
            };
          }

          // Execute the tool
          onToolExecuting?.(call.name, this.extractAction(call.name));

          const toolResult = await toolRouterService.executeTool(
            this.userId,
            toolCall
          );

          toolsExecuted.push(call.name);

          const summary = toolResult.success
            ? this.summarizeResult(toolResult.result)
            : `Error: ${toolResult.error}`;

          onToolResult?.(call.name, toolResult.success, summary);

          // Build the next message with tool result
          currentMessage = buildToolResultPrompt(
            call.name,
            toolResult.success,
            toolResult.result,
            toolResult.error
          );
        }
      } catch (error) {
        logger.error('Agent iteration error', { error, iteration: iterations });

        finalResponse =
          'I encountered an issue processing your request. Could you try rephrasing that?';
        break;
      }
    }

    if (iterations >= maxIterations) {
      logger.warn('Agent reached max iterations', { maxIterations });
      finalResponse =
        finalResponse ||
        'I was working on that but it took longer than expected. Let me know if you need anything else.';
    }

    // Add final response to history
    if (finalResponse) {
      this.conversationHistory.push({
        role: 'model',
        parts: [{ text: finalResponse }],
      });
    }

    // Keep history manageable
    if (this.conversationHistory.length > 40) {
      this.conversationHistory = this.conversationHistory.slice(-40);
    }

    return {
      finalResponse,
      iterations,
      toolsExecuted,
    };
  }

  /**
   * Simple response without tools (for fallback)
   */
  async generateSimpleResponse(
    message: string,
    context?: AgentContext
  ): Promise<string> {
    try {
      let systemPrompt = AGENT_SYSTEM_PROMPT;

      if (context) {
        const contextStr = buildConversationContext(
          context.calendar || [],
          context.tasks || []
        );
        systemPrompt = `${AGENT_SYSTEM_PROMPT}\n\n${contextStr}`;
      }

      const model = this.genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        },
      });

      const result = await model.generateContent(
        `${systemPrompt}\n\nUser: ${message}`
      );

      return result.response.text();
    } catch (error) {
      logger.error('Simple response generation failed', { error });
      throw error;
    }
  }

  /**
   * Get available tools info
   */
  async getAvailableTools(): Promise<GeminiFunctionDeclaration[]> {
    await this.initializeTools();
    return this.tools;
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.conversationHistory = [];
    logger.info('Agent conversation history cleared');
  }

  /**
   * Set the user ID for tool execution
   */
  setUserId(userId: string): void {
    this.userId = userId;
    this.toolsInitialized = false; // Re-initialize tools for new user
    logger.debug('Agent user ID set', { userId });
  }

  /**
   * Get current status
   */
  getStatus(): {
    toolsInitialized: boolean;
    toolCount: number;
    historyLength: number;
    hasPendingConfirmation: boolean;
  } {
    return {
      toolsInitialized: this.toolsInitialized,
      toolCount: this.tools.length,
      historyLength: this.conversationHistory.length,
      hasPendingConfirmation: voiceConfirmationService.hasPending(),
    };
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  /**
   * Extract function calls from Gemini response
   */
  private extractFunctionCalls(
    response: { candidates?: Array<{ content?: Content }> }
  ): FunctionCall[] {
    const calls: FunctionCall[] = [];

    if (!response.candidates?.[0]?.content?.parts) {
      return calls;
    }

    for (const part of response.candidates[0].content.parts) {
      if ('functionCall' in part && part.functionCall) {
        calls.push(part.functionCall);
      }
    }

    return calls;
  }

  /**
   * Format tool name for display
   */
  private formatToolName(name: string): string {
    return name
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Extract action from tool name
   */
  private extractAction(name: string): string {
    const parts = name.toLowerCase().split('_');
    return parts.length > 1 ? parts.slice(1).join(' ') : 'execute';
  }

  /**
   * Summarize a tool result for logging/display
   */
  private summarizeResult(result: unknown): string {
    if (result === null || result === undefined) {
      return 'No data returned';
    }

    if (typeof result === 'string') {
      return result.length > 100 ? `${result.substring(0, 100)}...` : result;
    }

    if (Array.isArray(result)) {
      return `${result.length} items returned`;
    }

    if (typeof result === 'object') {
      const keys = Object.keys(result as object);
      return `Object with keys: ${keys.slice(0, 5).join(', ')}${keys.length > 5 ? '...' : ''}`;
    }

    return String(result);
  }
}

// Export singleton instance
export const agentService = new AgentService();
