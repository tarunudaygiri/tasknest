import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDownToLine, ArrowLeft, CalendarDays, Check, CheckCircle2, Circle, FileText, Link2, MessageCircle, Paperclip, Pencil, Plus, Send, Trash2, UploadCloud } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, Button, Card, CardHeading, PageHeader, ProgressBar, StatusBadge } from '../../components/Ui';
import TaskForm from '../../components/TaskForm';
import { formatDate, relativeTime, taskTiming } from '../../utils/metrics';

const sizeText = (size = 0) => size < 1024 ? `${size} B` : size < 1048576 ? `${(size / 1024).toFixed(0)} KB` : `${(size / 1048576).toFixed(1)} MB`;

function EvidenceItem({ evidence, data }) {
  const sender = data.users.find((user) => user.id === evidence.submittedBy);
  return <div className="evidence-item" key={evidence.id}>
    <span className="file-icon"><FileText size={17} /></span>
    <div className="evidence-file-wrap"><div className="evidence-file-info"><b>{evidence.name}</b><small>{evidence.type || 'File'} · {sizeText(evidence.size)} · shared by {sender?.name || 'a teammate'}</small><em>{relativeTime(evidence.submittedAt)}</em></div>
      {evidence.preview && evidence.type?.startsWith('image/') && <img className="task-evidence-image" src={evidence.preview} alt={`Preview of ${evidence.name}`} />}
      {evidence.preview && evidence.type === 'application/pdf' && <a className="evidence-open-link" href={evidence.preview} target="_blank" rel="noreferrer"><FileText size={13} /> Open PDF preview</a>}
    </div>
    {evidence.preview && <a className="icon-button" href={evidence.preview} download={evidence.name} aria-label={`Download ${evidence.name}`}><ArrowDownToLine size={16} /></a>}
  </div>;
}

export default function TaskDetailsPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const { data, currentUser, updateTask, deleteTask, toggleSubtask, addSubtask, addComment, addEvidence } = useApp();
  const [editing, setEditing] = useState(false);
  const [subtaskText, setSubtaskText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [uploadError, setUploadError] = useState('');
  const task = data.tasks.find((item) => item.id === taskId);
  const project = task && data.projects.find((item) => item.id === task.projectId);
  const allowed = task && project && (currentUser.role === 'faculty' || project.memberIds.includes(currentUser.id));
  if (!allowed) return <Card className="not-found-card"><h2>This task isn’t available</h2><p>Check the task link or return to your task list.</p><Button variant="subtle" onClick={() => navigate('/app/tasks')}><ArrowLeft size={15} /> Back to tasks</Button></Card>;
  const assignee = data.users.find((user) => user.id === task.assigneeId);
  const projectLead = data.users.find((user) => user.id === project.ownerId);
  const isLeader = currentUser.role === 'leader' && project.ownerId === currentUser.id;
  const isFaculty = currentUser.role === 'faculty';
  const canUpdate = isLeader || task.assigneeId === currentUser.id;
  const canCollaborate = !isFaculty;
  const completedSubtasks = task.subtasks.filter((item) => item.done).length;
  const timing = taskTiming(task);
  const dependencies = task.dependencies.map((id) => data.tasks.find((item) => item.id === id)).filter(Boolean);

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError('');
    const save = (preview = '') => {
      addEvidence(task.id, { name: file.name, type: file.type || 'Unknown file', size: file.size, preview });
      event.target.value = '';
    };
    if (file.size > 700 * 1024) return save();
    const reader = new FileReader();
    reader.onload = () => save(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => { setUploadError('This file could not be read. Try selecting it again.'); event.target.value = ''; };
    reader.readAsDataURL(file);
  };

  const submitSubtask = (event) => { event.preventDefault(); if (!subtaskText.trim()) return; addSubtask(task.id, subtaskText); setSubtaskText(''); };
  const submitComment = (event) => { event.preventDefault(); if (!commentText.trim()) return; addComment(task.id, commentText); setCommentText(''); };
  const confirmDelete = () => { if (window.confirm(`Delete “${task.title}”? This also removes it from progress calculations.`)) { deleteTask(task.id); navigate(`/app/projects/${project.id}`); } };

  return <>
    <Link to={`/app/projects/${project.id}`} className="back-link page-back"><ArrowLeft size={15} /> {project.name}</Link>
    <PageHeader eyebrow="TASK DETAILS" title={task.title} description={task.description || 'No task description has been added.'} actions={<>{canUpdate && <label className="task-status-control"><span>Update status</span><select value={task.status} onChange={(event) => updateTask(task.id, { status: event.target.value })}><option>To Do</option><option>In Progress</option><option>Completed</option></select></label>}{isLeader && <><Button variant="subtle" onClick={() => setEditing(true)}><Pencil size={15} /> Edit</Button><Button variant="danger" onClick={confirmDelete}><Trash2 size={15} /></Button></>}</>} />
    <div className="task-detail-layout">
      <div className="task-detail-main">
        <Card className="task-overview-card"><div className="task-detail-badges"><StatusBadge>{task.status}</StatusBadge><StatusBadge tone={task.priority.toLowerCase()}>{task.priority} priority</StatusBadge><StatusBadge tone={timing === 'Overdue' ? 'overdue' : timing === 'Due soon' ? 'due-soon' : 'neutral'}>{timing === 'On track' ? 'On track' : timing}</StatusBadge></div><div className="task-detail-info-grid"><div><span>PROJECT</span><Link to={`/app/projects/${project.id}`}>{project.name}</Link></div><div><span>DEADLINE</span><b className={timing === 'Overdue' ? 'text-danger' : ''}><CalendarDays size={14} /> {formatDate(task.dueDate, { day: 'numeric', month: 'long', year: 'numeric' })}</b></div><div><span>ASSIGNED TO</span><div className="inline-person"><Avatar user={assignee} size="xs" /><b>{assignee?.name || 'Unassigned'}</b></div></div><div><span>TEAM LEADER</span><div className="inline-person"><Avatar user={projectLead} size="xs" /><b>{projectLead?.name || 'Team leader'}</b></div></div></div></Card>

        <Card className="subtasks-card"><CardHeading title="Subtasks" subtitle={task.subtasks.length ? `${completedSubtasks} of ${task.subtasks.length} steps complete` : 'Break the task into smaller steps'} />{task.subtasks.length > 0 && <div className="subtask-progress-row"><ProgressBar value={completedSubtasks / task.subtasks.length * 100} color="violet" /><span>{Math.round(completedSubtasks / task.subtasks.length * 100)}%</span></div>}<div className="subtask-list">{task.subtasks.map((subtask) => <label className={`subtask-row ${subtask.done ? 'subtask-done' : ''}`} key={subtask.id}><input type="checkbox" checked={subtask.done} disabled={!canUpdate} onChange={() => toggleSubtask(task.id, subtask.id)} /><span className="custom-check">{subtask.done && <Check size={13} />}</span><span>{subtask.title}</span></label>)}</div>{!task.subtasks.length && <div className="inline-empty">This task has no subtasks yet.</div>}{canCollaborate && <form className="add-subtask-form" onSubmit={submitSubtask}><input value={subtaskText} onChange={(event) => setSubtaskText(event.target.value)} placeholder="Add a subtask" aria-label="New subtask" /><Button variant="subtle" type="submit" disabled={!subtaskText.trim()}><Plus size={15} /> Add</Button></form>}</Card>

        <Card className="evidence-card"><CardHeading title="Evidence & files" subtitle="Share a draft, screenshot or supporting document" action={<span className="evidence-count">{task.evidence.length} files</span>} />{task.evidence.length ? <div className="evidence-list">{task.evidence.map((evidence) => <EvidenceItem key={evidence.id} evidence={evidence} data={data} />)}</div> : <div className="inline-empty">Evidence submitted for this task will appear here.</div>}{canCollaborate && <><input ref={fileRef} className="sr-only" type="file" onChange={handleUpload} /><button className="upload-dropzone" onClick={() => fileRef.current?.click()}><span><UploadCloud size={18} /></span><b>Click to upload evidence</b><small>Files stay in this browser. Small images and PDFs can be previewed.</small></button>{uploadError && <div className="form-error">{uploadError}</div>}</>}</Card>

        <Card className="comments-card"><CardHeading title="Comments" subtitle={`${task.comments.length} team ${task.comments.length === 1 ? 'note' : 'notes'}`} action={<MessageCircle size={16} className="heading-soft-icon" />} />{task.comments.length ? <div className="comment-list">{task.comments.map((comment) => { const author = data.users.find((user) => user.id === comment.userId); return <div className="comment-item" key={comment.id}><Avatar user={author} size="sm" /><div className="comment-body"><div><b>{author?.name || 'Teammate'}</b><small>{relativeTime(comment.createdAt)}</small></div><p>{comment.text}</p></div></div>; })}</div> : <div className="inline-empty">Start a conversation about this task.</div>}{canCollaborate && <form className="comment-form" onSubmit={submitComment}><Avatar user={currentUser} size="sm" /><input value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Write a comment…" aria-label="Write a comment" /><Button type="submit" disabled={!commentText.trim()}><Send size={15} /></Button></form>}</Card>
      </div>

      <aside className="task-detail-aside"><Card><CardHeading title="Task progress" subtitle="Small steps add up" /><div className="task-progress-ring" style={{ '--progress': task.status === 'Completed' ? 100 : Math.round((completedSubtasks / Math.max(task.subtasks.length, 1)) * 100) }}><div><b>{task.status === 'Completed' ? '100' : Math.round((completedSubtasks / Math.max(task.subtasks.length, 1)) * 100)}%</b><small>subtasks</small></div></div><div className="task-progress-foot"><span>{completedSubtasks} done</span><span>{task.subtasks.length - completedSubtasks} remaining</span></div><ProgressBar value={task.subtasks.length ? completedSubtasks / task.subtasks.length * 100 : task.status === 'Completed' ? 100 : 0} color="violet" height="md" /></Card>
        <Card><CardHeading title="Depends on" subtitle="Upstream tasks" action={<Link2 size={16} className="heading-soft-icon" />} />{dependencies.length ? <div className="dependency-list">{dependencies.map((dependency) => <Link key={dependency.id} to={`/app/tasks/${dependency.id}`} className="dependency-task"><span className={dependency.status === 'Completed' ? 'dependency-done' : ''}>{dependency.status === 'Completed' ? <CheckCircle2 size={15} /> : <Circle size={15} />}</span><span><b>{dependency.title}</b><small>{dependency.status}</small></span></Link>)}</div> : <div className="inline-empty">No dependencies linked.</div>}</Card>
        <Card className="task-context-card"><span className="context-icon"><CalendarDays size={17} /></span><div><b>Clear next steps</b><p>Update the task as the work moves forward so your team and guide see the latest progress.</p></div></Card></aside>
    </div>
    {editing && <TaskForm initial={task} projectId={project.id} onClose={() => setEditing(false)} onSave={(values) => updateTask(task.id, values)} />}
  </>;
}
