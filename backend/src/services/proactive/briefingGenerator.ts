import { llmService } from '../llm/llm.service.js';
import { ttsService } from '../voice/tts.service.js';
import { logger } from '../../utils/logger.js';
import type { CalendarEvent, Task, Briefing } from '../../types/index.js';

export async function generateBriefing(
  event: CalendarEvent | null,
  tasks: Task[],
  urgency: 'low' | 'medium' | 'high'
): Promise<Briefing> {
  try {
    logger.info('Generating proactive briefing', { urgency, hasEvent: !!event });

    const text = await llmService.generateBriefing(event, tasks, urgency);

    const briefing: Briefing = {
      id: crypto.randomUUID(),
      type: 'proactive',
      text,
      timestamp: new Date(),
      urgency,
      relatedEvent: event || undefined,
    };

    logger.info('Briefing generated', { briefingId: briefing.id });
    return briefing;
  } catch (error) {
    logger.error('Failed to generate briefing', { error });
    throw error;
  }
}

export async function generateBriefingAudio(text: string): Promise<Buffer> {
  try {
    logger.info('Generating briefing audio', { textLength: text.length });
    const audioBuffer = await ttsService.synthesize(text);
    logger.info('Briefing audio generated', { audioSize: audioBuffer.length });
    return audioBuffer;
  } catch (error) {
    logger.error('Failed to generate briefing audio', { error });
    throw error;
  }
}

export async function* streamBriefingAudio(
  text: string
): AsyncGenerator<Buffer> {
  logger.info('Streaming briefing audio', { textLength: text.length });

  try {
    for await (const chunk of ttsService.synthesizeStream(text)) {
      yield chunk;
    }
    logger.info('Briefing audio streaming complete');
  } catch (error) {
    logger.error('Failed to stream briefing audio', { error });
    throw error;
  }
}
