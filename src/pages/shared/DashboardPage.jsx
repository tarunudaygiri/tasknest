import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CalendarClock, CheckCheck, CheckCircle2, CircleAlert, Clock3, FolderKanban, Plus, Target, UsersRound } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../../context/AppContext';
import { Avatar, Card, CardHeading, ProgressBar, StatCard, StatusBadge, Button } from '../../components/Ui';
import { firstName, formatDate, projectProgress, relativeTime, taskTiming } from '../../utils/metrics';

function activityFor(user, data) {
  if (user.role === 'student') return data.activity.filter((item) => item.actorId === user.id || data.projects.some((project) => project.id === item.projectId && project.memberIds.includes(user.id)));
  if (user.role === 'leader') return data.activity.filter((item) => data.projects.some((project) => project.id === item.projectId && project.ownerId === user.id));
  return data.activity;
}

export default function DashboardPage() {
  const { data, currentUser } = useApp();
  const projects = data.projects.filter((project) => currentUser.role === 'faculty' || (currentUser.role === 'leader' ? project.ownerId === currentUser.id : project.memberIds.includes(currentUser.id)));
  const projectIds = projects.map((project) => project.id);
  const allTasks = data.tasks.filter((task) => projectIds.includes(task.projectId));
  const tasks = currentUser.role === 'student' ? allTasks.filter((task) => task.assigneeId === currentUser.id) : allTasks;
  const openTasks = tasks.filter((task) => task.status !== 'Completed');
  const overdue = tasks.filter((task) => taskTiming(task) === 'Overdue');
  const completed = tasks.filter((task) => task.status === 'Completed');
  const recent = activityFor(currentUser, data).slice(0, 5);
  const upcoming = [...openTasks].sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999')).slice(0, 4);
  const teamMembers = [...new Set(projects.flatMap((project) => project.memberIds))].map((id) => data.users.find((user) => user.id === id)).filter(Boolean);

  const trend = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const records = data.activity.filter((item) => projectIds.includes(item.projectId) && item.createdAt.slice(0, 10) === key);
    return { day: date.toLocaleDateString('en', { weekday: 'short' }), Updates: records.length, Completed: records.filter((item) => item.type === 'completed').length };
  }), [data.activity, projectIds.join('|')]);

  const greeting = currentUser.role === 'faculty' ? 'Your teams are moving forward.' : currentUser.role === 'leader' ? 'Let’s keep your team in sync.' : 'Ready for your next step?';
  const statData = currentUser.role === 'faculty' ? [
    { label: 'Teams to guide', value: projects.length, note: 'active student projects', icon: UsersRound, tone: 'blue' },
    { label: 'Projects in motion', value: projects.filter((project) => projectProgress(allTasks.filter((task) => task.projectId === project.id)) < 100).length, note: 'currently underway', icon: FolderKanban, tone: 'violet' },
    { label: 'Tasks completed', value: `${completed.length}/${tasks.length}`, note: 'across monitored teams', icon: CheckCircle2, tone: 'green' },
    { label: 'Need attention', value: overdue.length, note: 'overdue tasks', icon: CircleAlert, tone: overdue.length ? 'orange' : 'green' },
  ] : currentUser.role === 'leader' ? [
    { label: 'Active projects', value: projects.length, note: 'owned by your team', icon: FolderKanban, tone: 'violet' },
    { label: 'Open tasks', value: openTasks.length, note: 'across your projects', icon: CheckCheck, tone: 'blue' },
    { label: 'Completed', value: completed.length, note: 'tasks finished by the team', icon: CheckCircle2, tone: 'green' },
    { label: 'Overdue', value: overdue.length, note: 'tasks to check in on', icon: CircleAlert, tone: overdue.length ? 'orange' : 'green' },
  ] : [
    { label: 'My projects', value: projects.length, note: 'where you’re a team member', icon: FolderKanban, tone: 'violet' },
    { label: 'My open tasks', value: openTasks.length, note: 'ready for your next step', icon: CheckCheck, tone: 'blue' },
    { label: 'Completed', value: completed.length, note: 'tasks you’ve finished', icon: CheckCircle2, tone: 'green' },
    { label: 'Overdue', value: overdue.length, note: 'tasks needing an update', icon: CircleAlert, tone: overdue.length ? 'orange' : 'green' },
  ];

  return <div className="dashboard-page">
    <div className="welcome-row"><div><div className="eyebrow">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</div><h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {firstName(currentUser.name)} <span className="wave">✦</span></h1><p>{greeting}</p></div><div className="welcome-actions">{currentUser.role === 'leader' && <Link to="/app/projects" className="button button-primary"><Plus size={17} /> Create project</Link>}<Link to={currentUser.role === 'student' ? '/app/tasks' : '/app/progress'} className="button button-subtle">{currentUser.role === 'student' ? 'View my tasks' : 'View progress'} <ArrowRight size={16} /></Link></div></div>
    <div className="stats-grid">{statData.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>

    <div className="dashboard-grid">
      <div className="dashboard-main-stack">
        <Card className="chart-card"><CardHeading title={currentUser.role === 'student' ? 'My team activity' : currentUser.role === 'faculty' ? 'Team activity' : 'Project activity'} subtitle="Updates and tasks completed over the last 7 days" action={<span className="chart-period">Last 7 days</span>} />
          <div className="chart-legend"><span><i className="legend-violet" /> Team updates</span><span><i className="legend-blue" /> Tasks completed</span></div>
          <div className="activity-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 12, right: 5, left: -18, bottom: 0 }}><defs><linearGradient id="updates-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b7cf6" stopOpacity={0.22} /><stop offset="100%" stopColor="#8b7cf6" stopOpacity={0.02} /></linearGradient><linearGradient id="completed-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5b9ce8" stopOpacity={0.16} /><stop offset="100%" stopColor="#5b9ce8" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="#eef0f5" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#a2a8b5', fontSize: 11 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#a2a8b5', fontSize: 10 }} /><Tooltip contentStyle={{ borderRadius: 12, borderColor: '#ebeef4', boxShadow: '0 10px 28px #25274412', fontSize: 12 }} /><Area type="monotone" dataKey="Updates" stroke="#8c7cf6" strokeWidth={2.4} fill="url(#updates-fill)" activeDot={{ r: 4, strokeWidth: 0 }} /><Area type="monotone" dataKey="Completed" stroke="#62a4e8" strokeWidth={2.2} fill="url(#completed-fill)" activeDot={{ r: 4, strokeWidth: 0 }} /></AreaChart></ResponsiveContainer></div>
        </Card>

        <Card className="project-progress-card"><CardHeading title={currentUser.role === 'student' ? 'Projects I’m part of' : currentUser.role === 'faculty' ? 'Project progress' : 'Your projects'} subtitle="Based on completed tasks" action={<Link to={currentUser.role === 'faculty' ? '/app/teams' : '/app/projects'} className="text-link">View all <ArrowRight size={14} /></Link>} />
          {projects.length ? <div className="project-progress-list">{projects.slice(0, 4).map((project) => {
            const projectTasks = allTasks.filter((task) => task.projectId === project.id);
            const progress = projectProgress(projectTasks);
            const leader = data.users.find((user) => user.id === project.ownerId);
            return <Link className="project-progress-row" key={project.id} to={`/app/projects/${project.id}`}><span className={`project-mark mark-${project.color || 'violet'}`}><FolderKanban size={17} /></span><span className="project-row-info"><b>{project.name}</b><small>{leader ? `Led by ${leader.name.split(' ')[0]}` : `${project.memberIds.length} team members`}</small><ProgressBar value={progress} color={project.color || 'violet'} /></span><strong className="project-percent">{progress}%</strong></Link>;
          })}</div> : <div className="mini-empty">No active projects yet. Join a team to see progress here.</div>}
        </Card>

        <Card className="tasks-preview-card"><CardHeading title={currentUser.role === 'faculty' ? 'Tasks to review' : currentUser.role === 'leader' ? 'Team task snapshot' : 'My next tasks'} subtitle={`${openTasks.length} open ${openTasks.length === 1 ? 'task' : 'tasks'}`} action={<Link to="/app/tasks" className="text-link">Open task list <ArrowRight size={14} /></Link>} />
          {upcoming.length ? <div className="task-preview-list">{upcoming.map((task) => {
            const assignee = data.users.find((user) => user.id === task.assigneeId);
            const project = data.projects.find((item) => item.id === task.projectId);
            const timing = taskTiming(task);
            return <Link to={`/app/tasks/${task.id}`} className="task-preview-row" key={task.id}><span className={`task-check ${task.status === 'In Progress' ? 'task-check-active' : ''}`} /> <span className="task-preview-main"><b>{task.title}</b><small>{project?.name || 'Project'}{currentUser.role !== 'student' && assignee ? ` · ${assignee.name.split(' ')[0]}` : ''}</small></span><span className="task-preview-date"><span className={timing === 'Overdue' ? 'text-danger' : timing === 'Due soon' ? 'text-warning' : ''}><CalendarClock size={13} /> {formatDate(task.dueDate)}</span><StatusBadge tone={timing === 'Overdue' ? 'overdue' : task.priority.toLowerCase()}>{timing === 'On track' ? task.priority : timing}</StatusBadge></span></Link>;
          })}</div> : <div className="mini-empty">You’re all caught up on open tasks. Nice work.</div>}
        </Card>
      </div>

      <div className="dashboard-side-stack">
        <Card className="deadline-card"><CardHeading title="Coming up" subtitle="Deadlines worth a look" action={<CalendarClock size={16} className="heading-soft-icon" />} />{upcoming.length ? <div className="deadline-list">{upcoming.slice(0, 3).map((task) => <Link key={task.id} to={`/app/tasks/${task.id}`} className="deadline-item"><span className={`deadline-date ${taskTiming(task) === 'Overdue' ? 'deadline-late' : ''}`}><b>{new Date(`${task.dueDate}T00:00:00`).getDate()}</b><small>{new Date(`${task.dueDate}T00:00:00`).toLocaleDateString('en', { month: 'short' })}</small></span><span><b>{task.title}</b><small>{data.projects.find((project) => project.id === task.projectId)?.name}</small></span><span className="deadline-dot" /></Link>)}</div> : <div className="mini-empty">No deadlines coming up.</div>}<Link to="/app/tasks" className="full-width-link">See all tasks <ArrowRight size={14} /></Link></Card>

        <Card className="activity-card"><CardHeading title="Recent activity" subtitle="What’s happening in your workspace" action={<Activity size={16} className="heading-soft-icon" />} />{recent.length ? <div className="activity-list">{recent.map((item) => {
          const actor = data.users.find((user) => user.id === item.actorId);
          return <div className="activity-item" key={item.id}><Avatar user={actor} size="sm" /><div><p><b>{actor?.name || 'A teammate'}</b> {item.text} <strong>{item.target}</strong></p><small>{relativeTime(item.createdAt)}</small></div></div>;
        })}</div> : <div className="mini-empty">Updates from your team will show here.</div>}<Link to="/app/activity" className="full-width-link">View activity history <ArrowRight size={14} /></Link></Card>

        <Card className="team-glance-card"><CardHeading title="Your team" subtitle={`${teamMembers.length} people across your projects`} action={<UsersRound size={16} className="heading-soft-icon" />} /><div className="team-avatar-stack">{teamMembers.slice(0, 5).map((member) => <Avatar key={member.id} user={member} size="sm" />)}{teamMembers.length > 5 && <span className="stack-more">+{teamMembers.length - 5}</span>}</div><div className="team-glance-copy"><b>{teamMembers.slice(0, 2).map((member) => member.name.split(' ')[0]).join(' & ') || 'Your project team'}</b><small>Make space for everyone’s next contribution.</small></div>{currentUser.role === 'leader' && <Link to="/app/team" className="full-width-link">Manage team <ArrowRight size={14} /></Link>}</Card>
      </div>
    </div>
  </div>;
}
