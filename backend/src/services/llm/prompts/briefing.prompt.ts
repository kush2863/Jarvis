import type { CalendarEvent, Task } from '../../../types/index.js';

export function buildBriefingPrompt(
  event: CalendarEvent | null,
  tasks: Task[],
  urgency: 'low' | 'medium' | 'high'
): string {
  const urgentTasks = tasks.filter(
    (t) => t.status !== 'completed' && (t.priority === 'urgent' || t.priority === 'high')
  );

  let context = '';

  if (event) {
    const startTime = new Date(event.startTime);
    const minutesUntil = Math.round(
      (startTime.getTime() - Date.now()) / (1000 * 60)
    );
    const timeStr = startTime.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    context += `
## Upcoming Meeting
- Title: ${event.title}
- Time: ${timeStr} (in ${minutesUntil} minutes)
- Participants: ${event.participants.join(', ') || 'None specified'}
${event.description ? `- Description: ${event.description}` : ''}
${event.location ? `- Location: ${event.location}` : ''}
`;
  }

  if (urgentTasks.length > 0) {
    context += `
## Pending Tasks
${urgentTasks.map((t) => `- ${t.title} (${t.priority} priority, ${t.status})`).join('\n')}
`;
  }

  return `
Generate a brief, natural proactive alert for the user. The urgency level is: ${urgency}.

${context}

Requirements:
- Start with a gentle attention-getter ("Sir," or "If I may,")
- Be concise (2-4 sentences)
- Focus on the most important actionable information
- If there's a meeting soon, prioritize that
- Sound natural, not robotic
- Don't list items, speak naturally
`.trim();
}
