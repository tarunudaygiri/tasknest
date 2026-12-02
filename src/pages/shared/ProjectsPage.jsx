import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, FolderKanban, MoreHorizontal, Plus, Search, UsersRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Card, EmptyState, PageHeader, ProgressBar, StatusBadge } from '../../components/Ui';
import ProjectForm from '../../components/ProjectForm';
import { formatDate, projectProgress, taskCounts } from '../../utils/metrics';

export default function ProjectsPage() {
  const { data, currentUser, createProject, updateProject, deleteProject } = useApp();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(null);
  const [filter, setFilter] = useState('All projects');
  const projects = data.projects.filter((project) => currentUser.role === 'faculty' || (currentUser.role === 'leader' ? project.ownerId === currentUser.id : project.memberIds.includes(currentUser.id)));
  const visible = useMemo(() => projects.filter((project) => {
    const tasks = data.tasks.filter((task) => task.projectId === project.id);
    const progress = projectProgress(tasks);
    const matchesFilter = filter === 'All projects' || (filter === 'In progress' && progress < 100) || (filter === 'Completed' && progress === 100);
    return matchesFilter && `${project.name} ${project.description} ${project.goal}`.toLowerCase().includes(query.toLowerCase());
  }), [projects, data.tasks, query, filter]);

  const pageTitle = currentUser.role === 'student' ? 'My projects' : currentUser.role === 'faculty' ? 'Project monitoring' : 'Projects';
  const pageDesc = currentUser.role === 'faculty' ? 'Follow project health, milestones and activity across your student teams.' : currentUser.role === 'student' ? 'See the goals, people and progress behind the work you’re part of.' : 'Keep project goals, team ownership and milestones in one place.';

  const onSave = (values) => form?.project ? updateProject(form.project.id, values) : createProject(values);
  const confirmDelete = (project) => {
    if (window.confirm(`Remove “${project.name}” and its tasks from this browser workspace?`)) deleteProject(project.id);
  };

  return <>
    <PageHeader eyebrow="PROJECT SPACE" title={pageTitle} description={pageDesc} actions={currentUser.role === 'leader' && <Button onClick={() => setForm({ project: null })}><Plus size={16} /> Create project</Button>} />
    <div className="list-toolbar project-toolbar"><div className="project-filters">{['All projects', 'In progress', 'Completed'].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'filter-chip filter-active' : 'filter-chip'}>{item}{item === 'All projects' && <span>{projects.length}</span>}</button>)}</div><label className="inline-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" /></label></div>
    {visible.length ? <div className="project-card-grid">{visible.map((project) => {
      const projectTasks = data.tasks.filter((task) => task.projectId === project.id);
      const progress = projectProgress(projectTasks);
      const counts = taskCounts(projectTasks);
      const members = project.memberIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean);
      const faculty = data.users.find((user) => user.id === project.facultyId);
      return <Card className="project-card" key={project.id}>
        <div className="project-card-top"><span className={`project-mark mark-${project.color || 'violet'}`}><FolderKanban size={18} /></span>{currentUser.role === 'leader' && <div className="project-more-menu"><details><summary aria-label={`More actions for ${project.name}`}><MoreHorizontal size={17} /></summary><div className="menu-popover"><button onClick={() => setForm({ project })}>Edit project</button><button className="danger-menu-item" onClick={() => confirmDelete(project)}>Delete project</button></div></details></div>}</div>
        <Link to={`/app/projects/${project.id}`} className="project-title-link"><h2>{project.name}</h2></Link><p className="project-description">{project.description || 'A collaborative student project.'}</p>
        <div className="project-meta-row"><span><CalendarDays size={14} /> {project.endDate ? `Due ${formatDate(project.endDate)}` : 'No end date'}</span><span><UsersRound size={14} /> {members.length} members</span></div>
        <div className="project-goal"><b>Project goal</b><p>{project.goal || 'Add a goal to help your team stay aligned.'}</p></div>
        <div className="project-progress-summary"><div><span>Overall progress</span><b>{progress}%</b></div><ProgressBar value={progress} color={project.color || 'violet'} height="md" /></div>
        <div className="project-card-bottom"><div className="avatar-stack">{members.slice(0, 4).map((member) => <span key={member.id} title={member.name} className="stack-avatar"><span className={`avatar avatar-xs avatar-${member.color || 'violet'}`}>{member.initials || member.name.slice(0, 1)}</span></span>)}{members.length > 4 && <span className="stack-more">+{members.length - 4}</span>}</div><span className="project-task-count">{counts.completed} of {counts.total} tasks</span><StatusBadge tone={progress === 100 ? 'complete' : 'in-progress'}>{progress === 100 ? 'Complete' : 'In progress'}</StatusBadge></div>
        {currentUser.role === 'faculty' && faculty && <div className="project-guide-line">Guide: {faculty.name}</div>}
        <Link to={`/app/projects/${project.id}`} className="project-card-open">Open project <ArrowRight size={15} /></Link>
      </Card>;
    })}</div> : <Card><EmptyState icon={FolderKanban} title={query ? 'No projects match that search' : 'No projects to show'} description={currentUser.role === 'leader' ? 'Start with a project goal, then invite the people who will build it with you.' : 'Projects shared with your team will show up here.'} action={currentUser.role === 'leader' && <Button onClick={() => setForm({ project: null })}><Plus size={16} /> Create your first project</Button>} /></Card>}
    {form && <ProjectForm initial={form.project} onClose={() => setForm(null)} onSave={onSave} />}
  </>;
}
