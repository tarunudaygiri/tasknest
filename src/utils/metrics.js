export const todayISO = () => new Date().toISOString().slice(0, 10);

export function projectProgress(tasks) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((task) => task.status === 'Completed').length / tasks.length) * 100);
}

export function memberProgress(tasks, memberId) {
  const assigned = tasks.filter((task) => task.assigneeId === memberId);
  return assigned.length ? Math.round((assigned.filter((task) => task.status === 'Completed').length / assigned.length) * 100) : 0;
}

export function taskTiming(task) {
  if (task.status === 'Completed') return 'Complete';
  if (!task.dueDate) return 'No deadline';
  if (task.dueDate < todayISO()) return 'Overdue';
  const days = Math.ceil((new Date(`${task.dueDate}T00:00:00`) - new Date(`${todayISO()}T00:00:00`)) / 86400000);
  return days <= 3 ? 'Due soon' : 'On track';
}

export function taskCounts(tasks) {
  return {
    total: tasks.length,
    completed: tasks.filter((task) => task.status === 'Completed').length,
    inProgress: tasks.filter((task) => task.status === 'In Progress').length,
    toDo: tasks.filter((task) => task.status === 'To Do').length,
    overdue: tasks.filter((task) => taskTiming(task) === 'Overdue').length,
  };
}

export function contributionCounts(activity, tasks, userId) {
  const records = activity.filter((item) => item.actorId === userId);
  const assigned = tasks.filter((task) => task.assigneeId === userId).length;
  const completed = tasks.filter((task) => task.assigneeId === userId && task.status === 'Completed').length;
  const subtasks = records.filter((item) => item.type === 'subtask').length;
  const evidence = records.filter((item) => item.type === 'evidence').length;
  const comments = records.filter((item) => item.type === 'comment').length;
  return { assigned, completed, subtasks, evidence, comments, activities: records.length };
}

export function formatDate(value, options = { day: 'numeric', month: 'short' }) {
  if (!value) return 'No date';
  return new Intl.DateTimeFormat('en', options).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

export function relativeTime(value) {
  const hours = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 3600000));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

export function firstName(name = '') {
  return name.trim().replace(/^(Dr\.|Prof\.)\s+/i, '').split(/\s+/)[0] || 'there';
}
