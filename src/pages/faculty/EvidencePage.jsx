import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownToLine, FileText, Search, ShieldCheck, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, Card, PageHeader, StatusBadge } from '../../components/Ui';
import { relativeTime } from '../../utils/metrics';

const humanSize = (size = 0) => size >= 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`;

export default function EvidencePage() {
  const { data, currentUser } = useApp();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All evidence');
  const projectIds = data.projects.filter((project) => currentUser.role === 'faculty' || project.ownerId === currentUser.id).map((project) => project.id);
  const evidence = useMemo(() => data.tasks.filter((task) => projectIds.includes(task.projectId)).flatMap((task) => task.evidence.map((file) => ({ ...file, task }))).filter((file) => {
    const project = data.projects.find((item) => item.id === file.task.projectId);
    return `${file.name} ${file.task.title} ${project?.name || ''}`.toLowerCase().includes(query.toLowerCase()) && (type === 'All evidence' || (type === 'Images' ? file.type?.startsWith('image/') : type === 'Documents' ? !file.type?.startsWith('image/') : file.task.status !== 'Completed'));
  }).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)), [data.tasks, projectIds.join('|'), query, type, data.projects]);

  return <>
    <PageHeader eyebrow="EVIDENCE REVIEW" title="Evidence viewer" description="Review the files students submitted alongside their project work." />
    <Card className="evidence-viewer-card"><div className="list-toolbar"><label className="inline-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search files, tasks or projects" /></label><select value={type} onChange={(event) => setType(event.target.value)} aria-label="Filter evidence"><option>All evidence</option><option>Images</option><option>Documents</option><option>Open tasks</option></select></div>
      {evidence.length ? <div className="evidence-review-list">{evidence.map((file) => { const project = data.projects.find((item) => item.id === file.task.projectId); const sender = data.users.find((user) => user.id === file.submittedBy); return <article className="evidence-review-item" key={file.id}><div className="evidence-preview-box">{file.preview && file.type?.startsWith('image/') ? <img src={file.preview} alt={`Preview of ${file.name}`} /> : <span className="file-icon"><FileText size={22} /></span>}</div><div className="evidence-review-copy"><div className="evidence-review-tag"><StatusBadge tone={file.task.status === 'Completed' ? 'complete' : 'in-progress'}>{file.task.status === 'Completed' ? 'Completed task' : 'In progress'}</StatusBadge><small>{project?.name}</small></div><h3>{file.name}</h3><Link to={`/app/tasks/${file.task.id}`} className="evidence-task-link">{file.task.title}</Link><div className="evidence-review-meta"><span><Avatar user={sender} size="xs" /> {sender?.name || 'Team member'}</span><i /> <span>{file.type || 'File'} · {humanSize(file.size)}</span><i /> <span>{relativeTime(file.submittedAt)}</span></div>{file.preview && file.type === 'application/pdf' && <a className="evidence-open-link" href={file.preview} target="_blank" rel="noreferrer"><FileText size={14} /> Open PDF preview</a>}</div>{file.preview && <a href={file.preview} download={file.name} className="icon-button evidence-download" aria-label={`Download ${file.name}`}><ArrowDownToLine size={16} /></a>}</article>; })}</div> : <div className="evidence-viewer-empty"><span><ShieldCheck size={23} /></span><h3>{query || type !== 'All evidence' ? 'No evidence matches this view' : 'Nothing submitted yet'}</h3><p>Files submitted on task details will appear here with their project and contributor.</p><Link to="/app/tasks">Review tasks</Link></div>}
      <div className="table-footnote"><span>{evidence.length} {evidence.length === 1 ? 'file' : 'files'}</span><span>Files are local browser previews, not cloud uploads.</span></div>
    </Card>
  </>;
}
