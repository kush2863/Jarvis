import { Composio } from '@composio/core';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import type { ComposioSession, ToolRouterConfig } from '../../types/index.js';

// ============================================================================
// Composio Client
// ============================================================================

class ComposioClient {
  private client: Composio | null = null;
  private initialized = false;
  private sessions: Map<string, ComposioSession> = new Map();

  /**
   * Initialize the Composio client
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      logger.debug('Composio client already initialized');
      return;
    }

    try {
      logger.info('Initializing Composio client');

      this.client = new Composio({
        apiKey: env.COMPOSIO_API_KEY,
        baseURL: env.COMPOSIO_BASE_URL,
        allowTracking: false,
      });

      this.initialized = true;
      logger.info('Composio client initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Composio client', { error });
      throw error;
    }
  }

  /**
   * Get the Composio client instance
   */
  getClient(): Composio {
    if (!this.client || !this.initialized) {
      throw new Error('Composio client not initialized. Call initialize() first.');
    }
    return this.client;
  }

  /**
   * Check if client is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Create a new Tool Router session for a user
   */
  async createSession(userId: string, config?: ToolRouterConfig): Promise<ComposioSession> {
    const client = this.getClient();

    logger.info('Creating Tool Router session', { userId, config });

    try {
      // Create session with Tool Router
      const session = await client.create(userId, {
        toolkits: config?.toolkits,
        manageConnections: config?.manageConnections ?? true,
        // Tags must be specific enum values if provided
        tags: config?.tags as ('readOnlyHint' | 'destructiveHint' | 'idempotentHint' | 'openWorldHint')[] | undefined,
      });

      const composioSession: ComposioSession = {
        sessionId: session.sessionId,
        userId,
        mcpUrl: session.mcp.url,
        createdAt: new Date(),
        toolkits: config?.toolkits ?? [],
      };

      // Cache the session
      this.sessions.set(userId, composioSession);

      logger.info('Tool Router session created', {
        sessionId: session.sessionId,
        userId,
      });

      return composioSession;
    } catch (error) {
      logger.error('Failed to create Tool Router session', { error, userId });
      throw error;
    }
  }

  /**
   * Get or create a session for a user
   */
  async getOrCreateSession(userId: string, config?: ToolRouterConfig): Promise<ComposioSession> {
    const existing = this.sessions.get(userId);
    if (existing) {
      logger.debug('Using existing session', { sessionId: existing.sessionId });
      return existing;
    }

    return this.createSession(userId, config);
  }

  /**
   * Get session by user ID
   */
  getSession(userId: string): ComposioSession | undefined {
    return this.sessions.get(userId);
  }

  /**
   * Use an existing session by ID
   */
  async useSession(sessionId: string): Promise<{
    sessionId: string;
    mcpUrl: string;
    tools: () => Promise<unknown[]>;
    authorize: (toolkit: string) => Promise<unknown>;
    toolkits: () => Promise<unknown>;
  }> {
    const client = this.getClient();

    logger.debug('Using existing session', { sessionId });

    try {
      const session = await client.use(sessionId);
      return {
        sessionId: session.sessionId,
        mcpUrl: session.mcp.url,
        tools: session.tools,
        authorize: (toolkit: string) => session.authorize(toolkit),
        toolkits: session.toolkits,
      };
    } catch (error) {
      logger.error('Failed to use session', { error, sessionId });
      throw error;
    }
  }

  /**
   * Get available tools for a user's session
   */
  async getTools(userId: string): Promise<unknown[]> {
    const session = await this.getOrCreateSession(userId);

    try {
      const sessionHandle = await this.useSession(session.sessionId);
      const tools = await sessionHandle.tools();

      logger.debug('Retrieved tools for user', {
        userId,
        toolCount: Array.isArray(tools) ? tools.length : 0,
      });

      return tools as unknown[];
    } catch (error) {
      logger.error('Failed to get tools', { error, userId });
      throw error;
    }
  }

  /**
   * Get toolkit connection status
   */
  async getToolkitStatus(userId: string): Promise<unknown> {
    const session = await this.getOrCreateSession(userId);

    try {
      const sessionHandle = await this.useSession(session.sessionId);
      const toolkits = await sessionHandle.toolkits();

      logger.debug('Retrieved toolkit status', { userId });

      return toolkits;
    } catch (error) {
      logger.error('Failed to get toolkit status', { error, userId });
      throw error;
    }
  }

  /**
   * Initiate OAuth authorization for a toolkit
   */
  async authorizeToolkit(
    userId: string,
    toolkit: string,
    _callbackUrl?: string  // Prefixed with _ to indicate intentionally unused
  ): Promise<{ redirectUrl: string; connectedAccountId: string }> {
    const session = await this.getOrCreateSession(userId);

    try {
      const sessionHandle = await this.useSession(session.sessionId);
      const result = (await sessionHandle.authorize(toolkit)) as {
        redirectUrl: string;
        connectedAccountId: string;
      };

      logger.info('Toolkit authorization initiated', {
        userId,
        toolkit,
        connectedAccountId: result.connectedAccountId,
      });

      return result;
    } catch (error) {
      logger.error('Failed to authorize toolkit', { error, userId, toolkit });
      throw error;
    }
  }

  /**
   * Clear session for a user
   */
  clearSession(userId: string): void {
    this.sessions.delete(userId);
    logger.debug('Session cleared', { userId });
  }

  /**
   * Get connection status
   */
  getStatus(): { initialized: boolean; activeSessions: number } {
    return {
      initialized: this.initialized,
      activeSessions: this.sessions.size,
    };
  }
}

// Export singleton instance
export const composioClient = new ComposioClient();
