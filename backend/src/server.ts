import { createServer } from 'http';
import app from './app.js';
import { setupSocketIO } from './socket/index.js';
import { watcherService } from './services/proactive/watcher.service.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const httpServer = createServer(app);
const io = setupSocketIO(httpServer);

// Connect proactive watcher to Socket.io
watcherService.setSocketIO(io);

export function startServer(): void {
  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 Server running on port ${env.PORT}`);
    logger.info(`📡 Socket.io ready for connections`);
    logger.info(`🌍 Environment: ${env.NODE_ENV}`);

    // Start proactive monitoring
    watcherService.start();
    logger.info(`🔔 Proactive watcher started`);
  });
}

export { httpServer, io };
