import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, UsersRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card, CardHeading, PageHeader, ProgressBar, StatusBadge } from '../../components/Ui';
import { formatDate, projectProgress, taskTiming } from '../../utils/metrics';

export default function FacultyTeamsPage() {
  const { data } = useApp();
  const projects = data.projects;
  return <>
    <PageHeader eyebrow="FACULTY VIEW" title="Teams & projects" description="A high-level view of the teams you guide and the work they’re moving forward." />
    <div className="faculty-summary-grid"><Card><span className="summary-icon summary-violet"><UsersRound size={17} /></span><div><small>STUDENT TEAMS</small><b>{projects.length}</b></div></Card><Card><span className="summary-icon summary-blue"><CalendarDays size={17} /></span><div><small>OPEN TASKS</small><b>{data.tasks.filter((task) => task.status !== 'Completed').length}</b></div></Card><Card><span className="summary-icon summary-orange">!</span><div><small>OVERDUE</small><b>{data.tasks.filter((task) => taskTiming(task) === 'Overdue').length}</b></div></Card></div>
    <div className="faculty-team-list">{projects.map((project) => {
      const tasks = data.tasks.filter((task) => task.projectId === project.id);
      const progress = projectProgress(tasks);
      const leader = data.users.find((user) => user.id === project.ownerId);
      const overdue = tasks.filter((task) => taskTiming(task) === 'Overdue');
      const members = project.memberIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean);
      return <Card className="faculty-team-card" key={project.id}><div className="faculty-team-main"><div className="faculty-team-heading"><span className={`project-mark mark-${project.color || 'violet'}`}><UsersRound size={18} /></span><div><h2>{project.name}</h2><p>{project.description}</p></div><StatusBadge tone={progress === 100 ? 'complete' : 'in-progress'}>{progress === 100 ? 'Completed' : 'In progress'}</StatusBadge></div><div className="faculty-team-meta"><span>Team leader: <b>{leader?.name || 'Unassigned'}</b></span><span>{members.length} members</span><span>{tasks.length} tasks</span><span>{project.endDate ? `Target ${formatDate(project.endDate)}` : 'No target date'}</span></div><div className="faculty-progress-line"><div><span>Project progress</span><b>{progress}%</b></div><ProgressBar value={progress} color={project.color || 'violet'} height="md" /></div></div><div className="faculty-team-aside"><div className="faculty-avatars">{members.slice(0, 5).map((member) => <span key={member.id} title={member.name} className={`avatar avatar-sm avatar-${member.color || 'violet'}`}>{member.initials || member.name.slice(0, 1)}</span>)}</div><div className={`faculty-overdue ${overdue.length ? 'has-overdue' : ''}`}><b>{overdue.length}</b><small>overdue</small></div><Link to={`/app/projects/${project.id}`} className="button button-subtle">Open team <ArrowRight size={15} /></Link></div></Card>;
    })}</div>
    {!projects.length && <Card className="team-empty"><UsersRound size={24} /><h2>No teams assigned</h2><p>Teams connected to your faculty guide profile will appear here.</p></Card>}
    <Card className="faculty-guide-note"><div className="guide-note-mark">i</div><div><b>Monitoring view</b><p>Progress and contribution figures are calculated from task changes and team activity recorded in this browser.</p></div></Card>
  </>;
}
