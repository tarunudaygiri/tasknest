import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpDown, CalendarDays, CheckCheck, CircleAlert, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Card, EmptyState, PageHeader, StatusBadge } from '../../components/Ui';
import TaskForm from '../../components/TaskForm';
import { formatDate, taskTiming } from '../../utils/metrics';

const priorityRank = { High: 0, Medium: 1, Low: 2 };

export default function TasksPage() {
  const { data, currentUser, createTask, updateTask } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState('All statuses');
  const [priority, setPriority] = useState('All priorities');
  const [sort, setSort] = useState('deadline');
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const allProjects = data.projects.filter((project) => currentUser.role === 'faculty' || (currentUser.role === 'leader' ? project.ownerId === currentUser.id : project.memberIds.includes(currentUser.id)));
  const projectIds = allProjects.map((project) => project.id);
  const tasks = data.tasks.filter((task) => projectIds.includes(task.projectId) && (currentUser.role !== 'student' || task.assigneeId === currentUser.id));

  const visible = useMemo(() => [...tasks].filter((task) => {
    const project = data.projects.find((item) => item.id === task.projectId);
    const assignee = data.users.find((item) => item.id === task.assigneeId);
    const queryMatch = `${task.title} ${task.description} ${project?.name || ''} ${assignee?.name || ''}`.toLowerCase().includes(query.toLowerCase());
    return queryMatch && (status === 'All statuses' || task.status === status) && (priority === 'All priorities' || task.priority === priority);
  }).sort((a, b) => sort === 'priority' ? priorityRank[a.priority] - priorityRank[b.priority] : sort === 'status' ? a.status.localeCompare(b.status) : (a.dueDate || '9999').localeCompare(b.dueDate || '9999')), [tasks, data.projects, data.users, query, status, priority, sort]);

  const title = currentUser.role === 'student' ? 'My tasks' : currentUser.role === 'faculty' ? 'Pending & overdue tasks' : 'Task board';
  const description = currentUser.role === 'student' ? 'Keep track of what’s yours, what’s next and what you’ve finished.' : currentUser.role === 'faculty' ? 'Review task ownership, deadlines and status across your teams.' : 'A clear view of work across your projects and team members.';

  return <>
    <PageHeader eyebrow="TASK MANAGEMENT" title={title} description={description} actions={currentUser.role === 'leader' && <Button onClick={() => setTaskFormOpen(true)}><Plus size={16} /> Create task</Button>} />
    <div className="task-summary-strip"><div><CheckCheck size={17} /><span><b>{tasks.filter((task) => task.status === 'Completed').length}</b> completed</span></div><div><SlidersHorizontal size={16} /><span><b>{tasks.filter((task) => task.status === 'In Progress').length}</b> in progress</span></div><div className="summary-overdue"><CircleAlert size={16} /><span><b>{tasks.filter((task) => taskTiming(task) === 'Overdue').length}</b> overdue</span></div></div>
    <Card className="task-list-card"><div className="list-toolbar"><label className="inline-search"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); if (searchParams.has('search')) setSearchParams({}); }} placeholder="Search tasks, projects or people" /></label><div className="task-filters"><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>To Do</option><option>In Progress</option><option>Completed</option></select><select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select><select aria-label="Sort tasks" value={sort} onChange={(event) => setSort(event.target.value)}><option value="deadline">Sort: deadline</option><option value="priority">Sort: priority</option><option value="status">Sort: status</option></select></div></div>
      {visible.length ? <div className="table-scroll"><table className="data-table tasks-table"><thead><tr><th>Task</th>{currentUser.role !== 'student' && <th>Assignee</th>}<th>Priority</th><th>Deadline</th><th>Status</th><th /></tr></thead><tbody>{visible.map((task) => {
        const assignee = data.users.find((user) => user.id === task.assigneeId);
        const project = data.projects.find((item) => item.id === task.projectId);
        const timing = taskTiming(task);
        const canChange = currentUser.role === 'leader' || task.assigneeId === currentUser.id;
        return <tr key={task.id}><td><Link to={`/app/tasks/${task.id}`} className="table-primary-link">{task.title}</Link><small className="table-subline">{project?.name}{task.subtasks.length ? ` · ${task.subtasks.filter((item) => item.done).length}/${task.subtasks.length} subtasks` : ''}</small></td>{currentUser.role !== 'student' && <td><span className="table-person">{assignee?.name || 'Unassigned'}</span></td>}<td><StatusBadge tone={task.priority.toLowerCase()}>{task.priority}</StatusBadge></td><td><span className={`table-date ${timing === 'Overdue' ? 'text-danger' : timing === 'Due soon' ? 'text-warning' : ''}`}><CalendarDays size={13} /> {formatDate(task.dueDate)}</span></td><td>{canChange ? <select className="table-status-select" value={task.status} aria-label={`Status for ${task.title}`} onChange={(event) => updateTask(task.id, { status: event.target.value })}><option>To Do</option><option>In Progress</option><option>Completed</option></select> : <StatusBadge>{task.status}</StatusBadge>}</td><td><Link className="table-arrow" to={`/app/tasks/${task.id}`} aria-label={`Open ${task.title}`}><ArrowRight size={15} /></Link></td></tr>;
      })}</tbody></table></div> : <EmptyState icon={CheckCheck} title={query || status !== 'All statuses' || priority !== 'All priorities' ? 'No tasks match these filters' : 'You’re clear for now'} description={currentUser.role === 'leader' ? 'Create a task to give your team a clear next step.' : 'New work assigned to you will appear here.'} action={currentUser.role === 'leader' && <Button onClick={() => setTaskFormOpen(true)}><Plus size={16} /> Create task</Button>} />}
      <div className="table-footnote"><span>Showing {visible.length} of {tasks.length} tasks</span><span><ArrowUpDown size={13} /> Updates save automatically</span></div>
    </Card>
    {taskFormOpen && <TaskForm onClose={() => setTaskFormOpen(false)} onSave={createTask} />}
  </>;
}
