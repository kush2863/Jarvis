import type { CalendarEvent, Task } from '../../../types/index.js';

export function buildConversationContext(
  calendar: CalendarEvent[],
  tasks: Task[]
): string {
  const now = new Date();
  const todayStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const upcomingEvents = calendar
    .filter((e) => new Date(e.startTime) > now)
    .slice(0, 3)
    .map((e) => {
      const start = new Date(e.startTime);
      const time = start.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
      return `- ${e.title} at ${time}${e.participants.length > 0 ? ` with ${e.participants.join(', ')}` : ''}`;
    })
    .join('\n');

  const urgentTasks = tasks
    .filter((t) => t.status !== 'completed' && t.priority === 'urgent')
    .slice(0, 3)
    .map((t) => `- ${t.title} (${t.priority})`)
    .join('\n');

  const highPriorityTasks = tasks
    .filter((t) => t.status !== 'completed' && t.priority === 'high')
    .slice(0, 3)
    .map((t) => `- ${t.title}`)
    .join('\n');

  return `
## Current Context
Today is ${todayStr}. The current time is ${timeStr}.

## Upcoming Events
${upcomingEvents || 'No upcoming events today.'}

## Urgent Tasks
${urgentTasks || 'No urgent tasks.'}

## High Priority Tasks
${highPriorityTasks || 'No high priority tasks.'}
`.trim();
}
