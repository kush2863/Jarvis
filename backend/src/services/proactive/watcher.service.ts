import { Server } from 'socket.io';
import { getMockCalendar, getUpcomingMeeting } from '../../data/mockCalendar.js';
import { getMockTasks } from '../../data/mockTasks.js';
import {
  calculateMeetingUrgency,
  calculateTaskUrgency,
  shouldTriggerProactiveAlert,
} from './urgencyScorer.js';
import { generateBriefing, streamBriefingAudio } from './briefingGenerator.js';
import { SOCKET_EVENTS } from '../../socket/events.js';
import { logger } from '../../utils/logger.js';
import type { JarvisState } from '../../types/index.js';

const CHECK_INTERVAL = 60000; // Check every minute
const COOLDOWN_PERIOD = 5 * 60 * 1000; // 5 minute cooldown between alerts

class WatcherService {
  private io: Server | null = null;
  private intervalId: NodeJS.Timeout | null = null;
  private lastAlertTime: number = 0;
  private lastAlertedEventId: string | null = null;

  setSocketIO(io: Server) {
    this.io = io;
    logger.info('Proactive watcher connected to Socket.io');
  }

  start() {
    if (this.intervalId) {
      logger.warn('Watcher already running');
      return;
    }

    logger.info('Starting proactive watcher');
    this.intervalId = setInterval(() => this.check(), CHECK_INTERVAL);

    // Run initial check after a short delay
    setTimeout(() => this.check(), 5000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info('Proactive watcher stopped');
    }
  }

  async check() {
    if (!this.io) {
      logger.warn('Socket.io not connected, skipping check');
      return;
    }

    try {
      const now = Date.now();

      // Check cooldown
      if (now - this.lastAlertTime < COOLDOWN_PERIOD) {
        logger.debug('In cooldown period, skipping check');
        return;
      }

      // Get current context
      const tasks = getMockTasks();
      const upcomingMeeting = getUpcomingMeeting();

      // TODO: Background ingestion for RAG requires user context
      // This should be redesigned to run per-user when they connect
      // For now, skip RAG ingestion in the proactive watcher
      // ragService.ingestCalendarEvents(userId, calendar);
      // ragService.ingestTasks(userId, tasks);

      // Calculate urgency scores
      const meetingUrgency = upcomingMeeting
        ? calculateMeetingUrgency(upcomingMeeting)
        : null;
      const taskUrgency = calculateTaskUrgency(tasks);

      // Determine if we should alert
      const { shouldAlert, primaryReason } = shouldTriggerProactiveAlert(
        meetingUrgency,
        taskUrgency
      );

      if (!shouldAlert) {
        logger.debug('No proactive alert needed');
        return;
      }

      // Don't alert for the same event twice
      if (
        primaryReason === 'meeting' &&
        upcomingMeeting &&
        upcomingMeeting.id === this.lastAlertedEventId
      ) {
        logger.debug('Already alerted for this event');
        return;
      }

      logger.info('Triggering proactive alert', {
        reason: primaryReason,
        meetingUrgency: meetingUrgency?.urgency,
        taskUrgency: taskUrgency.urgency,
      });

      // Generate and broadcast briefing
      await this.broadcastBriefing(
        primaryReason === 'meeting' ? upcomingMeeting : null,
        tasks,
        meetingUrgency?.urgency || taskUrgency.urgency
      );

      // Update tracking
      this.lastAlertTime = now;
      if (primaryReason === 'meeting' && upcomingMeeting) {
        this.lastAlertedEventId = upcomingMeeting.id;
      }
    } catch (error) {
      logger.error('Error in proactive check', { error });
    }
  }

  private async broadcastBriefing(
    event: ReturnType<typeof getUpcomingMeeting>,
    tasks: ReturnType<typeof getMockTasks>,
    urgency: 'low' | 'medium' | 'high'
  ) {
    if (!this.io) return;

    try {
      // Generate briefing text
      const briefing = await generateBriefing(event, tasks, urgency);

      // Notify all connected clients
      const sockets = await this.io.fetchSockets();

      for (const socket of sockets) {
        // Emit state change
        socket.emit(SOCKET_EVENTS.SERVER.JARVIS_STATE, { state: 'speaking' as JarvisState });

        // Emit briefing alert
        socket.emit(SOCKET_EVENTS.SERVER.PROACTIVE_ALERT, { briefing });

        // Emit speaking event
        socket.emit(SOCKET_EVENTS.SERVER.JARVIS_SPEAKING, { text: briefing.text });

        // Emit transcript
        socket.emit(SOCKET_EVENTS.SERVER.TRANSCRIPT, {
          role: 'jarvis',
          text: briefing.text,
        });

        // Stream audio
        for await (const audioChunk of streamBriefingAudio(briefing.text)) {
          socket.emit(SOCKET_EVENTS.SERVER.JARVIS_AUDIO, audioChunk);
        }

        // Done
        socket.emit(SOCKET_EVENTS.SERVER.JARVIS_DONE);
        socket.emit(SOCKET_EVENTS.SERVER.JARVIS_STATE, { state: 'idle' as JarvisState });
      }

      logger.info('Proactive briefing broadcast complete', {
        clientCount: sockets.length,
      });
    } catch (error) {
      logger.error('Failed to broadcast briefing', { error });
    }
  }

  // Manual trigger for testing
  async triggerBriefing() {
    const calendar = getMockCalendar();
    const tasks = getMockTasks();
    const upcomingMeeting = calendar[0] || null; // Use first event for demo

    await this.broadcastBriefing(upcomingMeeting, tasks, 'medium');
  }
}

export const watcherService = new WatcherService();
