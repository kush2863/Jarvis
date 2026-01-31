---
name: check-services
description: Verify all Jarvis services are running correctly
disable-model-invocation: true
allowed-tools: Bash
---

Check all Jarvis services:

1. **Frontend** (Next.js):
   ```bash
   curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "Frontend not running"
   ```

2. **Backend** (Express):
   ```bash
   curl -s http://localhost:3001/api/health | jq
   ```

3. **WebSocket** (Socket.io):
   ```bash
   curl -s "http://localhost:3001/socket.io/?EIO=4&transport=polling" | head -c 100
   ```

4. Report status of each service with color-coded output.
