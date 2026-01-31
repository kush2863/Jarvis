import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';

// ============================================================================
// Kimi K2.5 Client - Direct Moonshot API
// ============================================================================

const MOONSHOT_BASE_URL = 'https://api.moonshot.cn/v1';
const KIMI_MODEL = 'kimi-k2-0711-preview';

export interface KimiMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface KimiOptions {
  temperature?: number;
  maxTokens?: number;
}

// Create client using OpenAI SDK with Moonshot base URL
const kimiClient = new OpenAI({
  apiKey: env.MOONSHOT_API_KEY,
  baseURL: MOONSHOT_BASE_URL,
});

export async function generateWithKimi(
  messages: KimiMessage[],
  systemPrompt: string,
  options: KimiOptions = {}
): Promise<string> {
  const { temperature = 0.6, maxTokens = 500 } = options;

  try {
    logger.debug('Kimi generation started', {
      messageCount: messages.length,
      temperature,
      maxTokens,
    });

    const fullMessages: KimiMessage[] = [
      { role: 'system', content: systemPrompt },
      ...messages,
    ];

    const response = await kimiClient.chat.completions.create({
      model: KIMI_MODEL,
      messages: fullMessages,
      temperature,
      max_tokens: maxTokens,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response from Kimi');
    }

    logger.debug('Kimi generation completed', {
      responseLength: content.length,
      finishReason: response.choices[0]?.finish_reason,
    });

    return content;
  } catch (error) {
    logger.error('Kimi generation failed', { error });
    throw ApiError.internal('Failed to generate response with Kimi');
  }
}

export async function* streamWithKimi(
  messages: KimiMessage[],
  systemPrompt: string,
  options: KimiOptions = {}
): AsyncGenerator<string> {
  const { temperature = 0.6, maxTokens = 500 } = options;

  try {
    logger.debug('Kimi streaming started', {
      messageCount: messages.length,
      temperature,
      maxTokens,
    });

    const fullMessages: KimiMessage[] = [
      { role: 'system', content: systemPrompt },
      ...messages,
    ];

    const stream = await kimiClient.chat.completions.create({
      model: KIMI_MODEL,
      messages: fullMessages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }

    logger.debug('Kimi streaming completed');
  } catch (error) {
    logger.error('Kimi streaming failed', { error });
    throw ApiError.internal('Failed to stream response with Kimi');
  }
}

// Simple response generation (no history)
export async function generateSimpleKimiResponse(prompt: string): Promise<string> {
  return generateWithKimi(
    [{ role: 'user', content: prompt }],
    'You are a helpful assistant.',
    { temperature: 0.5, maxTokens: 500 }
  );
}
