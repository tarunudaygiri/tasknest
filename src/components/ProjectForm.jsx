import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, Field, FormActions, Modal } from './Ui';

export default function ProjectForm({ initial, onClose, onSave }) {
  const { data, currentUser } = useApp();
  const [form, setForm] = useState(() => ({ name: initial?.name || '', description: initial?.description || '', goal: initial?.goal || '', startDate: initial?.startDate || new Date().toISOString().slice(0, 10), endDate: initial?.endDate || '', facultyId: initial?.facultyId || data.users.find((user) => user.role === 'faculty')?.id || '', memberIds: initial?.memberIds?.filter((id) => id !== currentUser.id) || [], color: initial?.color || 'violet' }));
  const [error, setError] = useState('');
  const students = data.users.filter((user) => user.role === 'student');
  const faculties = data.users.filter((user) => user.role === 'faculty');
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const toggleMember = (id) => setForm((current) => ({ ...current, memberIds: current.memberIds.includes(id) ? current.memberIds.filter((item) => item !== id) : [...current.memberIds, id] }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setError('Add a project name to continue.');
    if (form.endDate && form.startDate > form.endDate) return setError('The end date must be after the start date.');
    onSave({ ...form, name: form.name.trim(), description: form.description.trim(), goal: form.goal.trim() });
    onClose();
  };

  return <Modal title={initial ? 'Edit project' : 'Create a project'} description="Set a clear goal and bring your project team together." onClose={onClose} size="lg">
    <form className="form-stack" onSubmit={submit}>
      <Field label="Project name"><input value={form.name} onChange={set('name')} placeholder="e.g. Campus Connect" maxLength={70} required autoFocus /></Field>
      <Field label="Description"><textarea value={form.description} onChange={set('description')} placeholder="What is your team building or exploring?" rows={3} /></Field>
      <Field label="Project goal" hint="A useful outcome helps everyone stay aligned."><textarea value={form.goal} onChange={set('goal')} placeholder="What should be true by the end of this project?" rows={2} /></Field>
      <div className="form-pair"><Field label="Start date"><input type="date" value={form.startDate} onChange={set('startDate')} /></Field><Field label="Target end date"><input type="date" value={form.endDate} onChange={set('endDate')} /></Field></div>
      <Field label="Faculty guide"><select value={form.facultyId} onChange={set('facultyId')}><option value="">No guide selected</option>{faculties.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></Field>
      <div className="field"><span>Invite team members</span><div className="member-picker">{students.map((student) => <label key={student.id} className={`member-option ${form.memberIds.includes(student.id) ? 'member-option-selected' : ''}`}><input type="checkbox" checked={form.memberIds.includes(student.id)} onChange={() => toggleMember(student.id)} /><span className="member-option-name">{student.name}</span><small>{student.title}</small></label>)}</div><small>Students can see this project and their assigned tasks.</small></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <FormActions onCancel={onClose} submitLabel={initial ? 'Save project' : 'Create project'} />
    </form>
  </Modal>;
}
