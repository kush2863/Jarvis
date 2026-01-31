import type { CalendarEvent } from '../types/index.js';

function getTimeFromNow(minutesFromNow: number): Date {
  return new Date(Date.now() + minutesFromNow * 60 * 1000);
}

export function getMockCalendar(): CalendarEvent[] {
  return [
    {
      id: '1',
      title: 'Product Strategy Review',
      startTime: getTimeFromNow(15),
      endTime: getTimeFromNow(75),
      participants: ['Sarah Chen', 'Mike Johnson', 'Lisa Wong'],
      description: 'Q1 product roadmap review and prioritization',
      location: 'Conference Room A',
      isImportant: true,
    },
    {
      id: '2',
      title: '1:1 with Engineering Lead',
      startTime: getTimeFromNow(90),
      endTime: getTimeFromNow(120),
      participants: ['David Park'],
      description: 'Weekly sync on team progress and blockers',
    },
    {
      id: '3',
      title: 'Client Demo Call',
      startTime: getTimeFromNow(180),
      endTime: getTimeFromNow(240),
      participants: ['Alex Rivera', 'Client: Acme Corp'],
      description: 'Demo of new features for potential enterprise client',
      location: 'Zoom',
      isImportant: true,
    },
    {
      id: '4',
      title: 'Team Standup',
      startTime: getTimeFromNow(300),
      endTime: getTimeFromNow(315),
      participants: ['Engineering Team'],
      description: 'Daily standup meeting',
    },
    {
      id: '5',
      title: 'Investor Update Prep',
      startTime: getTimeFromNow(360),
      endTime: getTimeFromNow(420),
      participants: ['CFO', 'CEO'],
      description: 'Prepare materials for quarterly investor update',
      isImportant: true,
    },
  ];
}

export function getUpcomingMeeting(): CalendarEvent | null {
  const calendar = getMockCalendar();
  const now = Date.now();
  const thirtyMinutesFromNow = now + 30 * 60 * 1000;

  // Find meetings starting in the next 30 minutes
  const upcoming = calendar.find((event) => {
    const startTime = new Date(event.startTime).getTime();
    return startTime > now && startTime <= thirtyMinutesFromNow;
  });

  return upcoming || null;
}
