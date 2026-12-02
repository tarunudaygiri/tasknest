import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CheckCircle2, CircleAlert, Clock3, Target, UsersRound } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../../context/AppContext';
import { Avatar, Card, CardHeading, PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/Ui';
import { memberProgress, projectProgress, taskTiming } from '../../utils/metrics';

const chartColors = ['#8274ec', '#5b9fe3', '#5caf8a'];

export default function ProgressPage() {
  const { data, currentUser } = useApp();
  const projects = data.projects.filter((project) => currentUser.role === 'faculty' || (currentUser.role === 'leader' ? project.ownerId === currentUser.id : project.memberIds.includes(currentUser.id)));
  const projectIds = projects.map((project) => project.id);
  const tasks = data.tasks.filter((task) => projectIds.includes(task.projectId));
  const assigned = currentUser.role === 'student' ? tasks.filter((task) => task.assigneeId === currentUser.id) : tasks;
  const complete = tasks.filter((task) => task.status === 'Completed').length;
  const overall = projectProgress(tasks);
  const overdue = tasks.filter((task) => taskTiming(task) === 'Overdue').length;
  const statusData = [
    { name: 'Completed', value: tasks.filter((task) => task.status === 'Completed').length },
    { name: 'In progress', value: tasks.filter((task) => task.status === 'In Progress').length },
    { name: 'To do', value: tasks.filter((task) => task.status === 'To Do').length },
  ].filter((item) => item.value > 0);
  const projectData = projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project.id);
    return { name: project.name.length > 17 ? `${project.name.slice(0, 16)}…` : project.name, Progress: projectProgress(projectTasks), Completed: projectTasks.filter((task) => task.status === 'Completed').length, Total: projectTasks.length };
  });
  const memberIds = [...new Set(projects.flatMap((project) => project.memberIds))];
  const memberData = memberIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean).map((user) => {
    const memberTasks = tasks.filter((task) => task.assigneeId === user.id);
    const done = memberTasks.filter((task) => task.status === 'Completed').length;
    return { ...user, taskCount: memberTasks.length, done, progress: memberProgress(tasks, user.id), open: memberTasks.filter((task) => task.status !== 'Completed').length };
  }).sort((a, b) => b.progress - a.progress);

  const dayRows = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const day = date.toISOString().slice(0, 10);
    const count = data.activity.filter((entry) => projectIds.includes(entry.projectId) && entry.type === 'completed' && entry.createdAt.slice(0, 10) === day).length;
    return { day: date.toLocaleDateString('en', { weekday: 'short' }), Completed: count };
  }), [data.activity, projectIds.join('|')]);

  return <>
    <PageHeader eyebrow="PROGRESS OVERVIEW" title={currentUser.role === 'student' ? 'My progress' : currentUser.role === 'faculty' ? 'Team progress' : 'Project progress'} description="A live view of completed work, task health and progress across your projects." />
    <div className="stats-grid progress-stat-grid"><StatCard label="Overall progress" value={`${overall}%`} note={`${complete} of ${tasks.length} tasks complete`} icon={Target} tone="violet" /><StatCard label="In progress" value={tasks.filter((task) => task.status === 'In Progress').length} note="tasks being worked on" icon={Clock3} tone="blue" /><StatCard label="Still to do" value={tasks.filter((task) => task.status === 'To Do').length} note="tasks not started yet" icon={Activity} tone="peach" /><StatCard label="Overdue" value={overdue} note="tasks past their deadline" icon={CircleAlert} tone={overdue ? 'orange' : 'green'} /></div>
    <div className="progress-chart-grid"><Card className="progress-chart-card"><CardHeading title="Progress by project" subtitle="Completed tasks divided by total project tasks" action={<span className="chart-period">All projects</span>} /><div className="progress-bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={projectData} margin={{ top: 10, right: 6, left: -18, bottom: 2 }}><CartesianGrid stroke="#eef0f5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9299a8', fontSize: 11 }} dy={9} /><YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} axisLine={false} tickLine={false} tick={{ fill: '#a2a8b5', fontSize: 10 }} tickFormatter={(value) => `${value}%`} /><Tooltip formatter={(value) => [`${value}%`, 'Progress']} contentStyle={{ borderRadius: 12, borderColor: '#ebeef4', fontSize: 12 }} /><Bar dataKey="Progress" radius={[6, 6, 0, 0]} maxBarSize={48}>{projectData.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}</Bar></BarChart></ResponsiveContainer></div></Card>
      <Card className="status-chart-card"><CardHeading title="Task status" subtitle="Current state across your projects" /><div className="status-chart-wrap">{statusData.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={57} outerRadius={83} paddingAngle={4} stroke="none">{statusData.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, borderColor: '#ebeef4', fontSize: 12 }} /></PieChart></ResponsiveContainer> : <div className="chart-no-data">No tasks yet</div>}<div className="donut-center"><b>{tasks.length}</b><small>total tasks</small></div></div><div className="status-legend">{[['Completed', chartColors[0]], ['In progress', chartColors[1]], ['To do', chartColors[2]]].map(([label, color]) => <span key={label}><i style={{ background: color }} />{label}<b>{tasks.filter((task) => task.status === (label === 'To do' ? 'To Do' : label)).length}</b></span>)}</div></Card></div>

    <Card className="day-progress-card"><CardHeading title="Day-wise completion" subtitle="Tasks marked complete over the last 7 days" action={<span className="chart-period">Activity log</span>} /><div className="day-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={dayRows} margin={{ top: 8, right: 5, left: -18, bottom: 0 }}><CartesianGrid stroke="#eef0f5" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#a2a8b5', fontSize: 11 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#a2a8b5', fontSize: 10 }} /><Tooltip contentStyle={{ borderRadius: 12, borderColor: '#ebeef4', fontSize: 12 }} /><Bar dataKey="Completed" fill="#8174ed" radius={[5, 5, 0, 0]} maxBarSize={34} /></BarChart></ResponsiveContainer></div></Card>

    <Card className="member-progress-card"><CardHeading title="Member-wise progress" subtitle="Based on each person’s completed assigned tasks" action={<UsersRound size={16} className="heading-soft-icon" />} />{memberData.length ? <div className="table-scroll"><table className="data-table member-progress-table"><thead><tr><th>Team member</th><th>Progress</th><th>Tasks complete</th><th>Open tasks</th><th>Projects</th></tr></thead><tbody>{memberData.map((member) => <tr key={member.id}><td><div className="member-table-person"><Avatar user={member} size="sm" /><span><b>{member.name}</b><small>{member.id === currentUser.id ? 'You' : member.title}</small></span></div></td><td><div className="member-table-progress"><ProgressBar value={member.progress} color={member.color || 'violet'} /><b>{member.progress}%</b></div></td><td>{member.done} / {member.taskCount}</td><td>{member.open}</td><td>{projects.filter((project) => project.memberIds.includes(member.id)).length}</td></tr>)}</tbody></table></div> : <div className="mini-empty">Member progress will appear after tasks are assigned.</div>}</Card>
    <div className="progress-note"><CheckCircle2 size={16} /><span>Progress is calculated automatically from task status. Completing a task updates the team, project and member totals.</span><Link to="/app/tasks">Open tasks <ArrowRight size={14} /></Link></div>
  </>;
}
