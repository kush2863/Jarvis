import type { Task } from '../types/index.js';

function getDeadline(daysFromNow: number, hoursFromNow: number = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(date.getHours() + hoursFromNow);
  return date;
}

export function getMockTasks(): Task[] {
  return [
    {
      id: '1',
      title: 'Review Q1 budget proposal',
      deadline: getDeadline(0, 2), // 2 hours from now
      status: 'pending',
      priority: 'urgent',
      project: 'Finance',
    },
    {
      id: '2',
      title: 'Prepare investor deck slides',
      deadline: getDeadline(1),
      status: 'in_progress',
      priority: 'high',
      project: 'Fundraising',
    },
    {
      id: '3',
      title: 'Sign partnership agreement',
      deadline: getDeadline(0, 4), // 4 hours from now
      status: 'pending',
      priority: 'urgent',
      project: 'Business Development',
    },
    {
      id: '4',
      title: 'Code review for auth module',
      deadline: getDeadline(2),
      status: 'pending',
      priority: 'high',
      project: 'Engineering',
    },
    {
      id: '5',
      title: 'Update team documentation',
      deadline: getDeadline(3),
      status: 'pending',
      priority: 'medium',
      project: 'Operations',
    },
    {
      id: '6',
      title: 'Schedule quarterly reviews',
      deadline: getDeadline(5),
      status: 'pending',
      priority: 'low',
      project: 'HR',
    },
    {
      id: '7',
      title: 'Respond to customer feedback',
      deadline: getDeadline(1),
      status: 'in_progress',
      priority: 'medium',
      project: 'Customer Success',
    },
    {
      id: '8',
      title: 'Plan team offsite',
      deadline: getDeadline(7),
      status: 'pending',
      priority: 'low',
      project: 'Culture',
    },
  ];
}

export function getUrgentTasks(): Task[] {
  return getMockTasks().filter(
    (task) =>
      task.status !== 'completed' &&
      (task.priority === 'urgent' || task.priority === 'high')
  );
}
