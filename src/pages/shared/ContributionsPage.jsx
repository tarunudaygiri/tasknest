import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CheckCircle2, FileUp, MessageSquareText, Sparkles, Target } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, Card, CardHeading, PageHeader, StatCard } from '../../components/Ui';
import { contributionCounts } from '../../utils/metrics';

export default function ContributionsPage() {
  const { data, currentUser } = useApp();
  const projects = data.projects.filter((project) => currentUser.role === 'faculty' || (currentUser.role === 'leader' ? project.ownerId === currentUser.id : project.memberIds.includes(currentUser.id)));
  const projectIds = projects.map((project) => project.id);
  const tasks = data.tasks.filter((task) => projectIds.includes(task.projectId));
  const activity = data.activity.filter((entry) => projectIds.includes(entry.projectId));
  const members = [...new Set(projects.flatMap((project) => project.memberIds))].map((id) => data.users.find((user) => user.id === id)).filter(Boolean);
  const visibleMembers = currentUser.role === 'student' ? members.filter((member) => member.id === currentUser.id) : members;
  const mine = contributionCounts(activity, tasks, currentUser.id);
  const finalTotals = visibleMembers.reduce((total, member) => {
    const counts = contributionCounts(activity, tasks, member.id);
    Object.keys(total).forEach((key) => { total[key] += counts[key]; });
    return total;
  }, { assigned: 0, completed: 0, subtasks: 0, evidence: 0, comments: 0, activities: 0 });

  return <>
    <PageHeader eyebrow="CONTRIBUTION SUMMARY" title={currentUser.role === 'student' ? 'My contributions' : currentUser.role === 'faculty' ? 'Final contribution summary' : 'Team contributions'} description="The small actions behind project progress, gathered into one clear record." />
    <div className="stats-grid contribution-stats"><StatCard label={currentUser.role === 'student' ? 'Tasks assigned to me' : 'Tasks assigned'} value={currentUser.role === 'student' ? mine.assigned : finalTotals.assigned} note="ownership of project work" icon={Target} tone="violet" /><StatCard label="Tasks completed" value={currentUser.role === 'student' ? mine.completed : finalTotals.completed} note="work moved to done" icon={CheckCircle2} tone="green" /><StatCard label="Evidence shared" value={currentUser.role === 'student' ? mine.evidence : finalTotals.evidence} note="files submitted for review" icon={FileUp} tone="blue" /><StatCard label="Team activity" value={currentUser.role === 'student' ? mine.activities : finalTotals.activities} note="recorded contributions" icon={Activity} tone="peach" /></div>
    <Card className="contribution-table-card"><CardHeading title={currentUser.role === 'student' ? 'My contribution detail' : 'Member contribution detail'} subtitle="Activity is recorded automatically as the team works" />{visibleMembers.length ? <div className="table-scroll"><table className="data-table contribution-table"><thead><tr><th>Team member</th><th>Assigned</th><th>Completed</th><th>Subtasks</th><th>Evidence</th><th>Comments</th><th>Activity</th></tr></thead><tbody>{visibleMembers.map((member) => { const counts = contributionCounts(activity, tasks, member.id); return <tr key={member.id}><td><div className="member-table-person"><Avatar user={member} size="sm" /><span><b>{member.name}</b><small>{member.id === currentUser.id ? 'Your contribution' : member.title}</small></span></div></td><td>{counts.assigned}</td><td><span className="contribution-done"><CheckCircle2 size={14} /> {counts.completed}</span></td><td>{counts.subtasks}</td><td>{counts.evidence}</td><td>{counts.comments}</td><td>{counts.activities}</td></tr>; })}</tbody></table></div> : <div className="mini-empty">Contribution data will appear as project work is recorded.</div>}<div className="contribution-footnote"><Sparkles size={15} /><span>Contribution reflects tasks, subtasks, evidence, comments and activity recorded in this workspace.</span><Link to="/app/activity">View activity history <ArrowRight size={14} /></Link></div></Card>
    {currentUser.role !== 'student' && <div className="contribution-projects-grid">{projects.map((project) => { const projectTasks = tasks.filter((task) => task.projectId === project.id); const projectActivity = activity.filter((entry) => entry.projectId === project.id); const done = projectTasks.filter((task) => task.status === 'Completed').length; return <Card className="contribution-project-card" key={project.id}><div><span className={`project-mark mark-${project.color || 'violet'}`}><Target size={17} /></span><span><b>{project.name}</b><small>{project.memberIds.length} members · {projectActivity.length} activity records</small></span></div><strong>{done}<small> / {projectTasks.length} tasks complete</small></strong><Link to={`/app/projects/${project.id}`}>Open summary <ArrowRight size={14} /></Link></Card>; })}</div>}
  </>;
}
