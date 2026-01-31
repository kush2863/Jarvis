import type { CalendarEvent, Task } from '../../types/index.js';

export interface UrgencyScore {
  score: number;
  urgency: 'low' | 'medium' | 'high';
  reason: string;
  shouldAlert: boolean;
}

export function calculateMeetingUrgency(event: CalendarEvent): UrgencyScore {
  const now = Date.now();
  const startTime = new Date(event.startTime).getTime();
  const minutesUntil = Math.round((startTime - now) / (1000 * 60));

  // Meeting is in the past
  if (minutesUntil < 0) {
    return {
      score: 0,
      urgency: 'low',
      reason: 'Meeting has passed',
      shouldAlert: false,
    };
  }

  // Meeting is happening now
  if (minutesUntil <= 2) {
    return {
      score: 100,
      urgency: 'high',
      reason: 'Meeting starting now',
      shouldAlert: true,
    };
  }

  // Meeting in 5 minutes
  if (minutesUntil <= 5) {
    return {
      score: 90,
      urgency: 'high',
      reason: `Meeting in ${minutesUntil} minutes`,
      shouldAlert: true,
    };
  }

  // Meeting in 10 minutes
  if (minutesUntil <= 10) {
    const baseScore = event.isImportant ? 80 : 70;
    return {
      score: baseScore,
      urgency: 'high',
      reason: `Meeting in ${minutesUntil} minutes`,
      shouldAlert: true,
    };
  }

  // Meeting in 15 minutes
  if (minutesUntil <= 15) {
    const baseScore = event.isImportant ? 65 : 50;
    return {
      score: baseScore,
      urgency: 'medium',
      reason: `Meeting in ${minutesUntil} minutes`,
      shouldAlert: event.isImportant,
    };
  }

  // Meeting within 30 minutes
  if (minutesUntil <= 30) {
    return {
      score: event.isImportant ? 40 : 30,
      urgency: 'medium',
      reason: `Meeting in ${minutesUntil} minutes`,
      shouldAlert: false,
    };
  }

  // Meeting more than 30 minutes away
  return {
    score: 10,
    urgency: 'low',
    reason: `Meeting in ${minutesUntil} minutes`,
    shouldAlert: false,
  };
}

export function calculateTaskUrgency(tasks: Task[]): UrgencyScore {
  const now = Date.now();
  const urgentTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.priority === 'urgent'
  );
  const highPriorityTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.priority === 'high'
  );

  // Check for overdue urgent tasks
  const overdueTasks = urgentTasks.filter(
    (t) => new Date(t.deadline).getTime() < now
  );

  if (overdueTasks.length > 0) {
    return {
      score: 85,
      urgency: 'high',
      reason: `${overdueTasks.length} overdue urgent task${overdueTasks.length > 1 ? 's' : ''}`,
      shouldAlert: true,
    };
  }

  // Check for tasks due soon
  const dueSoonTasks = urgentTasks.filter((t) => {
    const hoursUntil = (new Date(t.deadline).getTime() - now) / (1000 * 60 * 60);
    return hoursUntil <= 2;
  });

  if (dueSoonTasks.length > 0) {
    return {
      score: 70,
      urgency: 'high',
      reason: `${dueSoonTasks.length} urgent task${dueSoonTasks.length > 1 ? 's' : ''} due soon`,
      shouldAlert: true,
    };
  }

  // Multiple high priority tasks
  if (highPriorityTasks.length >= 3) {
    return {
      score: 50,
      urgency: 'medium',
      reason: `${highPriorityTasks.length} high priority tasks pending`,
      shouldAlert: false,
    };
  }

  return {
    score: 20,
    urgency: 'low',
    reason: 'Tasks under control',
    shouldAlert: false,
  };
}

export function shouldTriggerProactiveAlert(
  meetingUrgency: UrgencyScore | null,
  taskUrgency: UrgencyScore
): { shouldAlert: boolean; primaryReason: 'meeting' | 'task' | null } {
  // Meeting alerts take priority
  if (meetingUrgency?.shouldAlert) {
    return { shouldAlert: true, primaryReason: 'meeting' };
  }

  // Then check tasks
  if (taskUrgency.shouldAlert) {
    return { shouldAlert: true, primaryReason: 'task' };
  }

  return { shouldAlert: false, primaryReason: null };
}
