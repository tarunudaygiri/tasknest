import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CheckCircle2, FileUp, MessageSquareText, Search, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, Card, PageHeader, StatusBadge } from '../../components/Ui';
import { relativeTime } from '../../utils/metrics';

const iconFor = (type) => ({ completed: CheckCircle2, evidence: FileUp, comment: MessageSquareText, assigned: UserPlus, subtask: CheckCircle2, project: Activity, status: Activity, member: UserPlus }[type] || Activity);

export default function ActivityPage() {
  const { data, currentUser } = useApp();
  const [filter, setFilter] = useState('All activity');
  const [query, setQuery] = useState('');
  const projects = data.projects.filter((project) => currentUser.role === 'faculty' || (currentUser.role === 'leader' ? project.ownerId === currentUser.id : project.memberIds.includes(currentUser.id)));
  const projectIds = projects.map((project) => project.id);
  const records = useMemo(() => [...data.activity].filter((entry) => projectIds.includes(entry.projectId)).filter((entry) => filter === 'All activity' || (filter === 'My activity' ? entry.actorId === currentUser.id : entry.type === filter)).filter((entry) => {
    const actor = data.users.find((user) => user.id === entry.actorId);
    const project = data.projects.find((item) => item.id === entry.projectId);
    return `${actor?.name || ''} ${entry.text} ${entry.target} ${project?.name || ''}`.toLowerCase().includes(query.toLowerCase());
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.activity, projectIds.join('|'), filter, query, currentUser.id, data.users, data.projects]);
  const types = ['All activity', 'My activity', 'completed', 'evidence', 'comment', 'assigned'];

  return <>
    <PageHeader eyebrow="WORKSPACE HISTORY" title="Activity history" description="A clear record of the work, decisions and updates across your projects." />
    <Card className="activity-history-card"><div className="list-toolbar activity-toolbar"><div className="activity-filter-tabs">{types.map((type) => <button key={type} className={filter === type ? 'filter-chip filter-active' : 'filter-chip'} onClick={() => setFilter(type)}>{type === 'completed' ? 'Completed' : type === 'evidence' ? 'Evidence' : type === 'comment' ? 'Comments' : type === 'assigned' ? 'Assignments' : type}</button>)}</div><label className="inline-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search activity" /></label></div>
      {records.length ? <div className="history-list">{records.map((entry) => { const actor = data.users.find((user) => user.id === entry.actorId); const project = data.projects.find((item) => item.id === entry.projectId); const task = data.tasks.find((item) => item.projectId === entry.projectId && (item.title === entry.target || entry.target.startsWith(`${item.title} ·`))); const Icon = iconFor(entry.type); const href = task ? `/app/tasks/${task.id}` : project ? `/app/projects/${project.id}` : '/app/activity'; return <div className="history-row" key={entry.id}><div className="history-avatar"><Avatar user={actor} size="sm" /><span className={`history-type type-${entry.type}`}><Icon size={11} /></span></div><div className="history-copy"><p><b>{actor?.name || 'A team member'}</b> {entry.text} <strong>{entry.target}</strong></p><small>{project?.name || 'Workspace'} <i /> {relativeTime(entry.createdAt)}</small></div><StatusBadge tone={entry.type === 'completed' ? 'complete' : entry.type}>{entry.type === 'completed' ? 'Completed' : entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}</StatusBadge><Link to={href} aria-label={`Open ${task?.title || project?.name || 'activity'}`} className="table-arrow"><Activity size={15} /></Link></div>; })}</div> : <div className="inline-empty">No activity matches this view yet.</div>}
      <div className="table-footnote"><span>{records.length} recorded {records.length === 1 ? 'action' : 'actions'}</span><span>Activity stays saved in this browser.</span></div>
    </Card>
  </>;
}
