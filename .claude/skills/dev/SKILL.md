---
name: dev
description: Start frontend and backend development servers for Jarvis
disable-model-invocation: true
allowed-tools: Bash
---

Start the Jarvis development environment:

1. First, check if dependencies are installed:
   - Frontend: `cd frontend && npm install`
   - Backend: `cd backend && npm install`

2. Start backend server (in background):
   ```bash
   cd backend && npm run dev &
   ```

3. Start frontend server:
   ```bash
   cd frontend && npm run dev
   ```

4. Verify both are running:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001/api/health
