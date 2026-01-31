import { composioClient } from './composio.client.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';
import type {
  ToolInfo,
  GeminiFunctionDeclaration,
  ToolCall,
  ToolCallResult,
} from '../../types/index.js';

// ============================================================================
// Tool Router Service
// ============================================================================

/**
 * High-risk actions that require voice confirmation
 */
const HIGH_RISK_ACTIONS = [
  // Email/Communication
  'send', 'post', 'reply', 'forward', 'delete', 'remove',
  // File operations
  'create', 'write', 'update', 'modify', 'upload',
  // Git/Code
  'commit', 'push', 'merge', 'deploy',
  // Tasks/Calendar
  'schedule', 'book', 'cancel', 'reschedule',
  // Payments/Orders
  'pay', 'order', 'purchase', 'subscribe',
];

/**
 * Tools that are read-only and safe to execute without confirmation
 */
const SAFE_TOOLKITS = [
  'hackernews',
  'weatherapi',
  'newsapi',
];

class ToolRouterService {
  private cachedTools: Map<string, unknown[]> = new Map();
  private cachedToolInfos: Map<string, ToolInfo[]> = new Map();
  private toolSchemas: Map<string, GeminiFunctionDeclaration> = new Map();

  /**
   * Initialize the tool router
   */
  async initialize(): Promise<void> {
    await composioClient.initialize();
    logger.info('Tool Router service initialized');
  }

  /**
   * Get raw tools from Composio for a user
   */
  async getRawTools(userId: string): Promise<unknown[]> {
    try {
      const tools = await composioClient.getTools(userId);
      this.cachedTools.set(userId, tools);
      return tools;
    } catch (error) {
      logger.error('Failed to get raw tools', { error, userId });
      throw error;
    }
  }

  /**
   * Convert Composio tools to Gemini function declarations
   */
  async getGeminiFunctions(userId: string): Promise<GeminiFunctionDeclaration[]> {
    try {
      const tools = await this.getRawTools(userId);

      const functions: GeminiFunctionDeclaration[] = [];

      for (const tool of tools) {
        const toolObj = tool as {
          name: string;
          description?: string;
          parameters?: {
            type?: string;
            properties?: Record<string, unknown>;
            required?: string[];
          };
          function?: {
            name: string;
            description?: string;
            parameters?: {
              type: string;
              properties?: Record<string, unknown>;
              required?: string[];
            };
          };
        };

        // Extract function definition from OpenAI format
        const fn = toolObj.function;
        const name = fn?.name || toolObj.name;
        const description = fn?.description || toolObj.description || `Execute ${name}`;

        // Build parameters schema - prefer function.parameters, fall back to toolObj.parameters
        const fnParams = fn?.parameters || toolObj.parameters;

        const parameters: GeminiFunctionDeclaration['parameters'] = {
          type: 'object',
          properties: fnParams?.properties || {},
          required: fnParams?.required || [],
        };

        const geminiFunction: GeminiFunctionDeclaration = {
          name,
          description,
          parameters,
        };

        functions.push(geminiFunction);
        this.toolSchemas.set(name, geminiFunction);
      }

      logger.debug('Converted tools to Gemini functions', {
        userId,
        count: functions.length,
      });

      return functions;
    } catch (error) {
      logger.error('Failed to get Gemini functions', { error, userId });
      return [];
    }
  }

  /**
   * Get tool information for display
   */
  async getToolInfos(userId: string): Promise<ToolInfo[]> {
    const cached = this.cachedToolInfos.get(userId);
    if (cached) return cached;

    try {
      const tools = await this.getRawTools(userId);

      const toolInfos: ToolInfo[] = tools.map((tool) => {
        const toolObj = tool as {
          name: string;
          description?: string;
          function?: {
            name: string;
            description?: string;
          };
        };

        const name = toolObj.function?.name || toolObj.name;
        const parts = name.split('_');
        const toolkit = parts[0]?.toLowerCase() || 'unknown';

        return {
          slug: name,
          name: this.formatToolName(name),
          toolkit,
          description: toolObj.function?.description || toolObj.description || '',
          requiresAuth: !SAFE_TOOLKITS.includes(toolkit),
          isConnected: true, // Assume connected if we got the tool
          category: this.categorizeToolkit(toolkit),
        };
      });

      this.cachedToolInfos.set(userId, toolInfos);
      return toolInfos;
    } catch (error) {
      logger.error('Failed to get tool infos', { error, userId });
      return [];
    }
  }

  /**
   * Check if a tool action requires confirmation
   */
  requiresConfirmation(toolName: string): boolean {
    if (!env.VOICE_CONFIRMATION_ENABLED) return false;

    const lowerName = toolName.toLowerCase();

    // Check if toolkit is safe (read-only)
    for (const safeToolkit of SAFE_TOOLKITS) {
      if (lowerName.startsWith(safeToolkit)) {
        return false;
      }
    }

    // Check for high-risk action keywords
    for (const action of HIGH_RISK_ACTIONS) {
      if (lowerName.includes(action)) {
        return true;
      }
    }

    // Default: don't require confirmation for unknown tools
    return false;
  }

  /**
   * Generate a spoken confirmation prompt for a tool
   */
  generateConfirmationPrompt(toolName: string, args: Record<string, unknown>): string {
    const formattedName = this.formatToolName(toolName);
    const action = this.extractAction(toolName);

    // Build context from arguments
    const contextParts: string[] = [];

    if (args.to || args.recipient || args.email) {
      contextParts.push(`to ${args.to || args.recipient || args.email}`);
    }
    if (args.subject) {
      contextParts.push(`with subject "${args.subject}"`);
    }
    if (args.title) {
      contextParts.push(`titled "${args.title}"`);
    }
    if (args.message && typeof args.message === 'string') {
      const preview = args.message.substring(0, 50);
      contextParts.push(`saying "${preview}${args.message.length > 50 ? '...' : ''}"`);
    }

    const context = contextParts.length > 0 ? ` ${contextParts.join(' ')}` : '';

    return `I'll ${action} ${formattedName}${context}. Should I proceed?`;
  }

  /**
   * Execute a tool call
   */
  async executeTool(
    userId: string,
    toolCall: ToolCall
  ): Promise<ToolCallResult> {
    const startTime = Date.now();

    try {
      logger.info('Executing tool', {
        userId,
        tool: toolCall.name,
        args: Object.keys(toolCall.arguments),
      });

      // Get the session and execute
      const session = await composioClient.getOrCreateSession(userId);
      const sessionHandle = await composioClient.useSession(session.sessionId);

      // Get tools with execute capability
      const tools = await sessionHandle.tools() as Array<{
        name: string;
        execute?: (args: Record<string, unknown>) => Promise<unknown>;
      }>;

      // Find the matching tool
      const tool = tools.find((t) => t.name === toolCall.name);

      if (!tool) {
        throw new Error(`Tool not found: ${toolCall.name}`);
      }

      if (!tool.execute) {
        throw new Error(`Tool ${toolCall.name} is not executable`);
      }

      // Execute the tool
      const result = await tool.execute(toolCall.arguments);

      const executionTimeMs = Date.now() - startTime;

      logger.info('Tool executed successfully', {
        tool: toolCall.name,
        executionTimeMs,
      });

      return {
        toolCallId: toolCall.id,
        toolName: toolCall.name,
        success: true,
        result,
      };
    } catch (error) {
      const executionTimeMs = Date.now() - startTime;

      logger.error('Tool execution failed', {
        error,
        tool: toolCall.name,
        executionTimeMs,
      });

      return {
        toolCallId: toolCall.id,
        toolName: toolCall.name,
        success: false,
        error: error instanceof Error ? error.message : 'Tool execution failed',
      };
    }
  }

  /**
   * Execute multiple tool calls in sequence
   */
  async executeToolCalls(
    userId: string,
    toolCalls: ToolCall[]
  ): Promise<ToolCallResult[]> {
    const results: ToolCallResult[] = [];

    for (const toolCall of toolCalls) {
      const result = await this.executeTool(userId, toolCall);
      results.push(result);

      // Stop if a critical tool fails
      if (!result.success && this.isCriticalTool(toolCall.name)) {
        logger.warn('Critical tool failed, stopping execution chain', {
          tool: toolCall.name,
        });
        break;
      }
    }

    return results;
  }

  /**
   * Get tool schema by name
   */
  getToolSchema(name: string): GeminiFunctionDeclaration | undefined {
    return this.toolSchemas.get(name);
  }

  /**
   * Clear cached tools for a user
   */
  clearCache(userId: string): void {
    this.cachedTools.delete(userId);
    this.cachedToolInfos.delete(userId);
  }

  /**
   * Get status of the tool router
   */
  getStatus(): {
    initialized: boolean;
    cachedUsers: number;
    totalSchemas: number;
  } {
    return {
      initialized: composioClient.isInitialized(),
      cachedUsers: this.cachedTools.size,
      totalSchemas: this.toolSchemas.size,
    };
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  /**
   * Format tool name for display
   */
  private formatToolName(name: string): string {
    // GITHUB_CREATE_ISSUE -> GitHub Create Issue
    return name
      .split('_')
      .map((part, index) => {
        if (index === 0) {
          // First part is toolkit - capitalize properly
          return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        }
        return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      })
      .join(' ');
  }

  /**
   * Extract action from tool name
   */
  private extractAction(name: string): string {
    const parts = name.toLowerCase().split('_');
    if (parts.length < 2) return 'use';

    const actionWords = parts.slice(1);

    // Map common actions to natural language
    const actionMap: Record<string, string> = {
      'send': 'send',
      'create': 'create',
      'get': 'get',
      'list': 'list',
      'delete': 'delete',
      'update': 'update',
      'post': 'post',
      'reply': 'reply to',
      'forward': 'forward',
    };

    for (const [key, value] of Object.entries(actionMap)) {
      if (actionWords.includes(key)) {
        return value;
      }
    }

    return actionWords.join(' ');
  }

  /**
   * Categorize toolkit
   */
  private categorizeToolkit(toolkit: string): ToolInfo['category'] {
    const categoryMap: Record<string, ToolInfo['category']> = {
      gmail: 'communication',
      slack: 'communication',
      discord: 'communication',
      github: 'development',
      gitlab: 'development',
      linear: 'development',
      jira: 'development',
      notion: 'productivity',
      todoist: 'productivity',
      calendar: 'productivity',
      googlecalendar: 'productivity',
      hackernews: 'data',
      reddit: 'data',
      newsapi: 'data',
      weatherapi: 'data',
    };

    return categoryMap[toolkit] || 'custom';
  }

  /**
   * Check if a tool is critical (failure should stop the chain)
   */
  private isCriticalTool(name: string): boolean {
    const lowerName = name.toLowerCase();
    return (
      lowerName.includes('auth') ||
      lowerName.includes('login') ||
      lowerName.includes('connect')
    );
  }
}

// Export singleton instance
export const toolRouterService = new ToolRouterService();
