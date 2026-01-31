---
name: test-voice
description: Test the voice pipeline with a sample phrase
disable-model-invocation: true
allowed-tools: Bash
---

Test the Jarvis voice pipeline:

1. Check backend is running:
   ```bash
   curl -s http://localhost:3001/api/health | jq
   ```

2. Test TTS endpoint with sample text:
   ```bash
   curl -X POST http://localhost:3001/api/voice/synthesize \
     -H "Content-Type: application/json" \
     -d '{"text": "Hello, I am Jarvis. How may I assist you today?", "stream": false}' \
     --output /tmp/jarvis-test.mp3 && \
   echo "Audio saved to /tmp/jarvis-test.mp3" && \
   afplay /tmp/jarvis-test.mp3
   ```

3. Report success or failure with latency metrics.
