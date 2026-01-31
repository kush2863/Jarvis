import { ElevenLabsClient } from 'elevenlabs';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';
import type { TTSOptions } from '../../types/index.js';

const client = new ElevenLabsClient({
  apiKey: env.ELEVEN_LABS_API_KEY,
});

class TTSService {
  private defaultVoiceId: string;
  private defaultModelId: string;

  constructor() {
    this.defaultVoiceId = env.ELEVEN_LABS_VOICE_ID;
    this.defaultModelId = 'eleven_turbo_v2_5'; // Fastest model
  }

  async synthesize(text: string, options: TTSOptions = {}): Promise<Buffer> {
    const voiceId = options.voiceId ?? this.defaultVoiceId;

    logger.info('TTS synthesis started', {
      textLength: text.length,
      voiceId,
    });

    try {
      const audio = await client.textToSpeech.convert(voiceId, {
        text,
        model_id: options.modelId ?? this.defaultModelId,
        voice_settings: {
          stability: options.stability ?? 0.5,
          similarity_boost: options.similarityBoost ?? 0.75,
        },
      });

      // Convert readable stream to buffer
      const chunks: Buffer[] = [];
      for await (const chunk of audio) {
        chunks.push(Buffer.from(chunk));
      }

      const buffer = Buffer.concat(chunks);
      logger.info('TTS synthesis complete', { audioSize: buffer.length });

      return buffer;
    } catch (error) {
      logger.error('TTS synthesis failed', { error });
      throw ApiError.internal('Voice synthesis failed');
    }
  }

  async *synthesizeStream(
    text: string,
    options: TTSOptions = {}
  ): AsyncGenerator<Buffer> {
    const voiceId = options.voiceId ?? this.defaultVoiceId;

    logger.info('TTS streaming started', { textLength: text.length });

    try {
      const audioStream = await client.textToSpeech.convertAsStream(voiceId, {
        text,
        model_id: options.modelId ?? this.defaultModelId,
        voice_settings: {
          stability: options.stability ?? 0.5,
          similarity_boost: options.similarityBoost ?? 0.75,
        },
      });

      for await (const chunk of audioStream) {
        yield Buffer.from(chunk);
      }

      logger.info('TTS streaming complete');
    } catch (error) {
      logger.error('TTS streaming failed', { error });
      throw ApiError.internal('Voice streaming failed');
    }
  }

  async getVoices() {
    try {
      const voices = await client.voices.getAll();
      return voices.voices;
    } catch (error) {
      logger.error('Failed to get voices', { error });
      throw ApiError.internal('Failed to get available voices');
    }
  }
}

export const ttsService = new TTSService();
