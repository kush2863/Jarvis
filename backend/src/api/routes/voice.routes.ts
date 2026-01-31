import { Router } from 'express';
import { sttService, ttsService } from '../../services/voice/index.js';
import { voiceLimiter } from '../middlewares/rateLimiter.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';

const router = Router();

// Apply voice rate limiting
router.use(voiceLimiter);

// POST /api/voice/transcribe
router.post(
  '/transcribe',
  asyncHandler(async (req, res) => {
    const { audio, language } = req.body;

    if (!audio) {
      throw ApiError.badRequest('Audio data is required');
    }

    const audioBuffer = Buffer.from(audio, 'base64');
    logger.info('Transcribing audio via REST', { audioSize: audioBuffer.length });

    const transcript = await sttService.transcribe(audioBuffer, { language });

    res.json({
      success: true,
      data: { transcript },
    });
  })
);

// POST /api/voice/synthesize
router.post(
  '/synthesize',
  asyncHandler(async (req, res) => {
    const { text, voiceId, stream = false } = req.body;

    if (!text?.trim()) {
      throw ApiError.badRequest('Text is required');
    }

    if (text.length > 5000) {
      throw ApiError.badRequest('Text exceeds maximum length of 5000 characters');
    }

    logger.info('Synthesizing speech via REST', {
      textLength: text.length,
      stream,
    });

    if (stream) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Transfer-Encoding', 'chunked');

      for await (const chunk of ttsService.synthesizeStream(text, { voiceId })) {
        res.write(chunk);
      }
      res.end();
    } else {
      const audioBuffer = await ttsService.synthesize(text, { voiceId });
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.send(audioBuffer);
    }
  })
);

export default router;
