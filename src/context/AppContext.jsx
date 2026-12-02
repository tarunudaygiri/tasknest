import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadSessionId, loadWorkspaceData, saveSessionId, saveWorkspaceData } from '../services/storage';

const AppContext = createContext(null);
const clone = (value) => JSON.parse(JSON.stringify(value));
const makeId = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`;

export function AppProvider({ children }) {
  const [data, setData] = useState(loadWorkspaceData);
  const [sessionId, setSessionId] = useState(loadSessionId);

  useEffect(() => {
    saveWorkspaceData(data);
  }, [data]);

  useEffect(() => {
    saveSessionId(sessionId);
  }, [sessionId]);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const soon = new Date();
    soon.setDate(soon.getDate() + 3);
    const soonISO = soon.toISOString().slice(0, 10);
    const notices = [];
    data.tasks.forEach((task) => {
      if (task.status === 'Completed' || !task.dueDate) return;
      const type = task.dueDate < today ? 'overdue' : task.dueDate <= soonISO ? 'deadline' : '';
      if (!type) return;
      const project = data.projects.find((item) => item.id === task.projectId);
      const recipients = [...new Set([task.assigneeId, project?.ownerId, project?.facultyId].filter(Boolean))];
      recipients.forEach((userId) => {
        const alreadyNotified = data.notifications.some((notice) => notice.userId === userId && notice.href === `/app/tasks/${task.id}` && notice.type === type);
        if (alreadyNotified) return;
        notices.push({ id: `auto-${type}-${task.id}-${userId}`, userId, type, title: type === 'overdue' ? 'Task overdue' : 'Deadline approaching', body: type === 'overdue' ? `“${task.title}” is past its deadline.` : `“${task.title}” is due soon.`, createdAt: new Date().toISOString(), read: false, href: `/app/tasks/${task.id}` });
      });
    });
    if (notices.length) setData((current) => {
      const fresh = notices.filter((notice) => !current.notifications.some((item) => item.id === notice.id));
      return fresh.length ? { ...current, notifications: [...fresh, ...current.notifications] } : current;
    });
  }, [data.tasks, data.projects, data.notifications]);

  const currentUser = data.users.find((user) => user.id === sessionId) || null;

  const signIn = (email, password) => {
    const user = data.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
    if (!user) return { ok: false, message: 'That email and password do not match a demo account.' };
    setSessionId(user.id);
    return { ok: true, user };
  };

  const signUp = (form) => {
    if (data.users.some((user) => user.email.toLowerCase() === form.email.trim().toLowerCase())) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const user = { id: makeId('u'), name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role || 'student', title: form.role === 'leader' ? 'Team leader' : 'Student member' };
    setData((current) => ({ ...current, users: [...current.users, user] }));
    setSessionId(user.id);
    return { ok: true, user };
  };

  const signOut = () => setSessionId('');

  const commitActivity = (draft, actorId, type, text, target, projectId) => {
    draft.activity.unshift({ id: makeId('a'), actorId, type, text, target, projectId, createdAt: new Date().toISOString() });
  };

  const createProject = (values) => {
    const project = { ...values, id: makeId('p'), memberIds: [...new Set([currentUser.id, ...(values.memberIds || [])])], ownerId: currentUser.id, facultyId: values.facultyId || '', color: values.color || 'violet' };
    setData((current) => {
      const draft = clone(current);
      draft.projects.unshift(project);
      commitActivity(draft, currentUser.id, 'project', 'created the project', project.name, project.id);
      return draft;
    });
    return project;
  };

  const updateProject = (projectId, values) => setData((current) => {
    const draft = clone(current);
    const project = draft.projects.find((item) => item.id === projectId);
    if (!project) return current;
    Object.assign(project, values, { memberIds: [...new Set([project.ownerId, ...(values.memberIds || project.memberIds || [])])] });
    commitActivity(draft, currentUser.id, 'project', 'updated the project', project.name, project.id);
    if (project.facultyId) draft.notifications.unshift({ id: makeId('n'), userId: project.facultyId, type: 'project', title: 'Project updated', body: `${project.name} has a new project update.`, createdAt: new Date().toISOString(), read: false, href: `/app/projects/${project.id}` });
    return draft;
  });

  const deleteProject = (projectId) => setData((current) => {
    const draft = clone(current);
    const project = draft.projects.find((item) => item.id === projectId);
    if (!project) return current;
    draft.projects = draft.projects.filter((item) => item.id !== projectId);
    draft.tasks = draft.tasks.filter((task) => task.projectId !== projectId);
    commitActivity(draft, currentUser.id, 'project', 'archived the project', project.name, projectId);
    return draft;
  });

  const createTask = (values) => {
    const project = data.projects.find((item) => item.id === values.projectId);
    const task = {
      ...values,
      id: makeId('t'),
      status: values.status || 'To Do',
      dependencies: values.dependencies || [],
      subtasks: (values.subtasks || []).map((item) => typeof item === 'string' ? { id: makeId('s'), title: item, done: false } : item),
      comments: [], evidence: [], createdAt: new Date().toISOString(),
    };
    setData((current) => {
      const draft = clone(current);
      draft.tasks.unshift(task);
      const assignee = draft.users.find((user) => user.id === task.assigneeId);
      commitActivity(draft, currentUser.id, 'assigned', `assigned a task to ${assignee?.name || 'a team member'}`, task.title, task.projectId);
      if (assignee) draft.notifications.unshift({ id: makeId('n'), userId: assignee.id, type: 'assigned', title: 'New task assigned', body: `${currentUser.name} assigned “${task.title}”${project ? ` in ${project.name}` : ''}.`, createdAt: new Date().toISOString(), read: false, href: `/app/tasks/${task.id}` });
      return draft;
    });
    return task;
  };

  const updateTask = (taskId, values) => setData((current) => {
    const draft = clone(current);
    const task = draft.tasks.find((item) => item.id === taskId);
    if (!task) return current;
    const wasCompleted = task.status === 'Completed';
    Object.assign(task, values);
    if (values.assigneeId && values.assigneeId !== current.tasks.find((item) => item.id === taskId)?.assigneeId) {
      const assignee = draft.users.find((user) => user.id === values.assigneeId);
      commitActivity(draft, currentUser.id, 'assigned', `assigned a task to ${assignee?.name || 'a team member'}`, task.title, task.projectId);
      if (assignee) draft.notifications.unshift({ id: makeId('n'), userId: assignee.id, type: 'assigned', title: 'New task assigned', body: `${currentUser.name} assigned “${task.title}” to you.`, createdAt: new Date().toISOString(), read: false, href: `/app/tasks/${task.id}` });
    }
    if (values.status && values.status !== (wasCompleted ? 'Completed' : current.tasks.find((item) => item.id === taskId)?.status)) {
      if (values.status === 'Completed') {
        commitActivity(draft, currentUser.id, 'completed', 'completed', task.title, task.projectId);
        const project = draft.projects.find((item) => item.id === task.projectId);
        [...new Set([task.assigneeId, project?.ownerId, project?.facultyId].filter(Boolean))].forEach((userId) => draft.notifications.unshift({ id: makeId('n'), userId, type: 'completed', title: 'Task completed', body: `${currentUser.name} completed “${task.title}”.`, createdAt: new Date().toISOString(), read: false, href: `/app/tasks/${task.id}` }));
      } else {
        commitActivity(draft, currentUser.id, 'status', `moved a task to ${values.status}`, task.title, task.projectId);
      }
    }
    return draft;
  });

  const deleteTask = (taskId) => setData((current) => {
    const task = current.tasks.find((item) => item.id === taskId);
    if (!task) return current;
    const draft = clone(current);
    draft.tasks = draft.tasks.filter((item) => item.id !== taskId).map((item) => ({ ...item, dependencies: item.dependencies.filter((dependencyId) => dependencyId !== taskId) }));
    commitActivity(draft, currentUser.id, 'deleted', 'deleted the task', task.title, task.projectId);
    return draft;
  });

  const toggleSubtask = (taskId, subtaskId) => setData((current) => {
    const draft = clone(current);
    const task = draft.tasks.find((item) => item.id === taskId);
    const subtask = task?.subtasks.find((item) => item.id === subtaskId);
    if (!subtask) return current;
    subtask.done = !subtask.done;
    if (subtask.done) commitActivity(draft, currentUser.id, 'subtask', 'completed a subtask in', `${task.title} · ${subtask.title}`, task.projectId);
    return draft;
  });

  const addSubtask = (taskId, title) => setData((current) => {
    const draft = clone(current);
    const task = draft.tasks.find((item) => item.id === taskId);
    if (!task || !title.trim()) return current;
    task.subtasks.push({ id: makeId('s'), title: title.trim(), done: false });
    commitActivity(draft, currentUser.id, 'subtask', 'added a subtask to', task.title, task.projectId);
    return draft;
  });

  const addComment = (taskId, text) => setData((current) => {
    const draft = clone(current);
    const task = draft.tasks.find((item) => item.id === taskId);
    if (!task || !text.trim()) return current;
    task.comments.push({ id: makeId('c'), userId: currentUser.id, text: text.trim(), createdAt: new Date().toISOString() });
    commitActivity(draft, currentUser.id, 'comment', 'commented on', task.title, task.projectId);
    return draft;
  });

  const addEvidence = (taskId, evidence) => setData((current) => {
    const draft = clone(current);
    const task = draft.tasks.find((item) => item.id === taskId);
    if (!task) return current;
    task.evidence.push({ ...evidence, id: makeId('e'), submittedBy: currentUser.id, submittedAt: new Date().toISOString() });
    commitActivity(draft, currentUser.id, 'evidence', 'submitted evidence for', task.title, task.projectId);
    const project = draft.projects.find((item) => item.id === task.projectId);
    [project?.ownerId, project?.facultyId].filter(Boolean).forEach((userId) => draft.notifications.unshift({ id: makeId('n'), userId, type: 'evidence', title: 'Evidence submitted', body: `${currentUser.name} shared “${evidence.name}” for ${task.title}.`, createdAt: new Date().toISOString(), read: false, href: `/app/tasks/${task.id}` }));
    return draft;
  });

  const addTeamMember = (projectId, memberId) => setData((current) => {
    const draft = clone(current);
    const project = draft.projects.find((item) => item.id === projectId);
    const member = draft.users.find((item) => item.id === memberId);
    if (!project || !member || project.memberIds.includes(memberId)) return current;
    project.memberIds.push(memberId);
    commitActivity(draft, currentUser.id, 'member', `added ${member.name} to`, project.name, projectId);
    draft.notifications.unshift({ id: makeId('n'), userId: memberId, type: 'project', title: 'You joined a project', body: `${currentUser.name} added you to ${project.name}.`, createdAt: new Date().toISOString(), read: false, href: `/app/projects/${project.id}` });
    return draft;
  });

  const removeTeamMember = (projectId, memberId) => setData((current) => {
    const draft = clone(current);
    const project = draft.projects.find((item) => item.id === projectId);
    if (!project || memberId === project.ownerId) return current;
    const member = draft.users.find((item) => item.id === memberId);
    project.memberIds = project.memberIds.filter((id) => id !== memberId);
    draft.tasks.forEach((task) => { if (task.projectId === projectId && task.assigneeId === memberId) task.assigneeId = project.ownerId; });
    commitActivity(draft, currentUser.id, 'member', `removed ${member?.name || 'a member'} from`, project.name, projectId);
    return draft;
  });

  const updateProfile = (values) => setData((current) => ({ ...current, users: current.users.map((user) => user.id === currentUser.id ? { ...user, ...values } : user) }));

  const markNotificationRead = (notificationId) => setData((current) => ({ ...current, notifications: current.notifications.map((item) => item.id === notificationId ? { ...item, read: true } : item) }));
  const markAllNotificationsRead = () => setData((current) => ({ ...current, notifications: current.notifications.map((item) => item.userId === currentUser.id ? { ...item, read: true } : item) }));

  const value = useMemo(() => ({
    data, currentUser, signIn, signUp, signOut, createProject, updateProject, deleteProject,
    createTask, updateTask, deleteTask, toggleSubtask, addSubtask, addComment, addEvidence,
    addTeamMember, removeTeamMember, updateProfile, markNotificationRead, markAllNotificationsRead,
  }), [data, sessionId]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
