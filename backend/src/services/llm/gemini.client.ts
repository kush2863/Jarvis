import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

// Use gemini-1.5-flash for speed (hackathon priority)
const model = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.7,
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 500,
  },
});

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export async function generateWithGemini(
  messages: GeminiMessage[],
  systemPrompt: string
): Promise<string> {
  try {
    logger.debug('Generating response with Gemini', {
      messageCount: messages.length,
    });

    const chat = model.startChat({
      history: messages.slice(0, -1).map((m) => ({
        role: m.role,
        parts: m.parts,
      })),
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
      },
    });

    // The last message is the current user input
    const lastMessage = messages[messages.length - 1];
    const prompt = `${systemPrompt}\n\nUser: ${lastMessage.parts[0].text}`;

    const result = await chat.sendMessage(prompt);
    const response = result.response.text();

    logger.debug('Gemini response generated', {
      responseLength: response.length,
    });

    return response;
  } catch (error) {
    logger.error('Gemini generation failed', { error });
    throw error;
  }
}

export async function generateSimpleResponse(prompt: string): Promise<string> {
  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    logger.error('Gemini simple generation failed', { error });
    throw error;
  }
}
