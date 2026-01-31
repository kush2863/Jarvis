import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { ApiError } from '../../utils/ApiError.js';
import type { STTOptions } from '../../types/index.js';

const deepgram = createClient(env.DEEPGRAM_API_KEY);

class STTService {
  async transcribe(
    audioBuffer: Buffer,
    options: STTOptions = {}
  ): Promise<string> {
    try {
      logger.info('Starting transcription', {
        audioSize: audioBuffer.length,
        language: options.language,
      });

      const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
        audioBuffer,
        {
          model: 'nova-2',
          language: options.language || 'en',
          smart_format: true,
          punctuate: true,
        }
      );

      if (error) {
        logger.error('Deepgram transcription error', { error });
        throw ApiError.internal('Transcription failed');
      }

      const transcript =
        result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';

      logger.info('Transcription complete', {
        transcriptLength: transcript.length,
      });

      return transcript;
    } catch (error) {
      logger.error('STT transcription failed', { error });
      throw ApiError.internal('Speech-to-text failed');
    }
  }

  createLiveTranscriptionStream(
    onTranscript: (transcript: string, isFinal: boolean) => void,
    onError: (error: Error) => void
  ) {
    try {
      const connection = deepgram.listen.live({
        model: 'nova-2',
        language: 'en',
        smart_format: true,
        punctuate: true,
        interim_results: true,
        utterance_end_ms: 1000,
        vad_events: true,
      });

      connection.on(LiveTranscriptionEvents.Open, () => {
        logger.info('Deepgram live connection opened');
      });

      connection.on(LiveTranscriptionEvents.Transcript, (data) => {
        const transcript = data.channel?.alternatives?.[0]?.transcript || '';
        const isFinal = data.is_final || false;

        if (transcript) {
          onTranscript(transcript, isFinal);
        }
      });

      connection.on(LiveTranscriptionEvents.Error, (error) => {
        logger.error('Deepgram live error', { error });
        onError(new Error('Live transcription error'));
      });

      connection.on(LiveTranscriptionEvents.Close, () => {
        logger.info('Deepgram live connection closed');
      });

      return {
        send: (audioChunk: Buffer) => {
          if (connection.getReadyState() === 1) {
            connection.send(audioChunk);
          }
        },
        close: () => {
          connection.finish();
        },
      };
    } catch (error) {
      logger.error('Failed to create live transcription stream', { error });
      throw ApiError.internal('Failed to start live transcription');
    }
  }
}

export const sttService = new STTService();
