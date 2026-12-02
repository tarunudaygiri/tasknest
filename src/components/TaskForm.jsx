import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Field, FormActions, Modal } from './Ui';

export default function TaskForm({ initial, onClose, onSave, projectId }) {
  const { data, currentUser } = useApp();
  const projects = data.projects.filter((project) => currentUser.role === 'faculty' || project.ownerId === currentUser.id || project.memberIds.includes(currentUser.id));
  const defaultProjectId = projectId || initial?.projectId || projects[0]?.id || '';
  const defaultProject = data.projects.find((item) => item.id === defaultProjectId);
  const defaultMembers = defaultProject ? data.users.filter((user) => defaultProject.memberIds.includes(user.id) && user.role !== 'faculty') : [];
  const [form, setForm] = useState(() => ({ projectId: defaultProjectId, title: initial?.title || '', description: initial?.description || '', assigneeId: initial?.assigneeId || defaultMembers.find((user) => user.id !== defaultProject?.ownerId)?.id || defaultMembers[0]?.id || '', priority: initial?.priority || 'Medium', status: initial?.status || 'To Do', dueDate: initial?.dueDate || '', dependencies: initial?.dependencies || [], subtasksText: initial?.subtasks?.map((subtask) => subtask.title).join('\n') || '' }));
  const selectedProject = projectId || form.projectId;
  const project = data.projects.find((item) => item.id === selectedProject);
  const members = project ? data.users.filter((user) => project.memberIds.includes(user.id) && user.role !== 'faculty') : [];
  const options = data.tasks.filter((task) => task.projectId === selectedProject && task.id !== initial?.id);
  const [error, setError] = useState('');
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const toggleDependency = (id) => setForm((current) => ({ ...current, dependencies: current.dependencies.includes(id) ? current.dependencies.filter((item) => item !== id) : [...current.dependencies, id] }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.projectId || !form.title.trim() || !form.assigneeId || !form.dueDate) return setError('Complete the project, task name, assignee and deadline.');
    const titles = form.subtasksText.split('\n').map((line) => line.trim()).filter(Boolean);
    const subtasks = initial ? titles.map((title) => {
      const existing = initial.subtasks.find((subtask) => subtask.title === title);
      return existing ? { ...existing } : { id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, done: false };
    }) : titles;
    const value = { ...form, title: form.title.trim(), description: form.description.trim(), subtasks };
    delete value.subtasksText;
    onSave(value);
    onClose();
  };

  return <Modal title={initial ? 'Edit task' : 'Create a task'} description="Make the next step clear, with one owner and a realistic deadline." onClose={onClose} size="lg">
    <form className="form-stack" onSubmit={submit}>
      {!projectId && <Field label="Project"><select value={form.projectId} onChange={(event) => { const nextProject = data.projects.find((item) => item.id === event.target.value); const nextMember = data.users.find((user) => user.id !== nextProject?.ownerId && nextProject?.memberIds.includes(user.id) && user.role !== 'faculty') || data.users.find((user) => nextProject?.memberIds.includes(user.id)); setForm((current) => ({ ...current, projectId: event.target.value, dependencies: [], assigneeId: nextMember?.id || '' })); }} required>{projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>}
      <Field label="Task name"><input value={form.title} onChange={set('title')} placeholder="e.g. Share the first prototype" maxLength={90} required autoFocus /></Field>
      <Field label="Description"><textarea value={form.description} onChange={set('description')} rows={3} placeholder="Add context and what done looks like." /></Field>
      <div className="form-pair"><Field label="Assign to"><select value={form.assigneeId} onChange={set('assigneeId')} required>{members.map((member) => <option key={member.id} value={member.id}>{member.name}{member.id === project?.ownerId ? ' · Leader' : ''}</option>)}</select></Field><Field label="Deadline"><input type="date" min={undefined} value={form.dueDate} onChange={set('dueDate')} required /></Field></div>
      <div className="form-pair"><Field label="Priority"><select value={form.priority} onChange={set('priority')}><option>Low</option><option>Medium</option><option>High</option></select></Field><Field label="Status"><select value={form.status} onChange={set('status')}><option>To Do</option><option>In Progress</option><option>Completed</option></select></Field></div>
      <div className="field"><span>Dependencies</span>{options.length ? <div className="dependency-picker">{options.map((task) => <label key={task.id} className="dependency-option"><input type="checkbox" checked={form.dependencies.includes(task.id)} onChange={() => toggleDependency(task.id)} /><span>{task.title}</span></label>)}</div> : <small>No other tasks in this project to link yet.</small>}<small>These tasks should be finished before this work begins.</small></div>
      <Field label="Subtasks" hint="Add one smaller step per line."><textarea rows={3} value={form.subtasksText} onChange={set('subtasksText')} placeholder={'Draft the first version\nReview it with the team'} /></Field>
      {error && <div className="form-error" role="alert">{error}</div>}
      <FormActions onCancel={onClose} submitLabel={initial ? 'Save task' : 'Create task'} />
    </form>
  </Modal>;
}
