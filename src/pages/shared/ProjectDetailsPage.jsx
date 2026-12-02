import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, CircleAlert, Clock3, Plus, UsersRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Card, CardHeading, PageHeader, ProgressBar, StatusBadge } from '../../components/Ui';
import { formatDate, projectProgress, taskTiming } from '../../utils/metrics';
import ProjectForm from '../../components/ProjectForm';
import TaskForm from '../../components/TaskForm';

export default function ProjectDetailsPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { data, currentUser, updateProject, createTask } = useApp();
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const project = data.projects.find((item) => item.id === projectId);
  const isMember = project && (project.ownerId === currentUser.id || project.memberIds.includes(currentUser.id) || currentUser.role === 'faculty');
  if (!project || !isMember) return <Card className="not-found-card"><h2>We couldn’t find that project</h2><p>It may have been moved or you may not have access to it.</p><Button variant="subtle" onClick={() => navigate('/app/projects')}><ArrowLeft size={15} /> Back to projects</Button></Card>;
  const tasks = data.tasks.filter((task) => task.projectId === project.id);
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const progress = projectProgress(tasks);
  const members = project.memberIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean);
  const faculty = data.users.find((user) => user.id === project.facultyId);
  const overdue = tasks.filter((task) => taskTiming(task) === 'Overdue').length;

  return <>
    <Link to="/app/projects" className="back-link page-back"><ArrowLeft size={15} /> All projects</Link>
    <PageHeader eyebrow="PROJECT DETAILS" title={project.name} description={project.description} actions={<>{currentUser.role === 'leader' && <Button variant="subtle" onClick={() => setShowProjectForm(true)}>Edit project</Button>}{currentUser.role === 'leader' && <Button onClick={() => setShowTaskForm(true)}><Plus size={16} /> Create task</Button>}</>} />
    <div className="project-detail-grid">
      <div className="project-detail-main">
        <Card className="project-overview-card"><div className="project-detail-title"><span className={`project-mark mark-${project.color || 'violet'}`}><Target size={19} /></span><div><div className="eyebrow">PROJECT GOAL</div><p>{project.goal || 'Your team has not added a goal yet.'}</p></div></div><div className="detail-progress-row"><div><span>Overall progress</span><b>{progress}%</b></div><ProgressBar value={progress} color={project.color || 'violet'} height="md" /></div><div className="project-detail-meta"><span><CalendarDays size={15} /> Started {formatDate(project.startDate)}</span><span><CalendarDays size={15} /> Target {project.endDate ? formatDate(project.endDate) : 'not set'}</span></div></Card>
        <Card className="detail-task-card"><CardHeading title="Project tasks" subtitle={`${completed} of ${tasks.length} complete · ${overdue} overdue`} action={currentUser.role === 'leader' && <Button variant="subtle" onClick={() => setShowTaskForm(true)}><Plus size={15} /> Add task</Button>} />{tasks.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Task</th><th>Owner</th><th>Priority</th><th>Deadline</th><th>Status</th><th /></tr></thead><tbody>{tasks.map((task) => { const owner = data.users.find((user) => user.id === task.assigneeId); const timing = taskTiming(task); return <tr key={task.id}><td><Link to={`/app/tasks/${task.id}`} className="table-primary-link">{task.title}</Link><small className="table-subline">{task.subtasks.length ? `${task.subtasks.filter((item) => item.done).length}/${task.subtasks.length} subtasks` : 'No subtasks'}</small></td><td>{owner?.name || 'Unassigned'}</td><td><StatusBadge tone={task.priority.toLowerCase()}>{task.priority}</StatusBadge></td><td className={timing === 'Overdue' ? 'text-danger' : ''}>{formatDate(task.dueDate)}</td><td><StatusBadge>{task.status}</StatusBadge></td><td><Link className="table-arrow" to={`/app/tasks/${task.id}`}><ArrowRight size={15} /></Link></td></tr>; })}</tbody></table></div> : <div className="mini-empty">No tasks yet. Add the first step for this project.</div>}</Card>
      </div>
      <div className="project-detail-aside">
        <Card><CardHeading title="Project team" subtitle={`${members.length} members`} action={<UsersRound size={16} className="heading-soft-icon" />} /><div className="member-list">{members.map((member) => <div className="member-row" key={member.id}><Avatar user={member} /><span><b>{member.name}</b><small>{member.id === project.ownerId ? 'Team leader' : 'Student member'}</small></span></div>)}</div>{faculty && <div className="faculty-guide"><span className="guide-icon"><CircleAlert size={15} /></span><span><small>FACULTY GUIDE</small><b>{faculty.name}</b></span></div>}{currentUser.role === 'leader' && <Link className="full-width-link" to="/app/team">Manage team <ArrowRight size={14} /></Link>}</Card>
        <Card><CardHeading title="Project health" subtitle="A quick look at the work" /><div className="health-list"><div><span><CheckCircle2 size={15} /> Completed</span><b>{completed}</b></div><div><span><Clock3 size={15} /> In progress</span><b>{tasks.filter((task) => task.status === 'In Progress').length}</b></div><div><span><CircleAlert size={15} /> Overdue</span><b className={overdue ? 'text-danger' : ''}>{overdue}</b></div></div></Card>
      </div>
    </div>
    {showProjectForm && <ProjectForm initial={project} onClose={() => setShowProjectForm(false)} onSave={(values) => updateProject(project.id, values)} />}
    {showTaskForm && <TaskForm projectId={project.id} onClose={() => setShowTaskForm(false)} onSave={createTask} />}
  </>;
}
