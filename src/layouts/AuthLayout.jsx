import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, CheckCircle2, CircleDot, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { firstName, projectProgress } from '../utils/metrics';

export default function AuthLayout({ children, footer }) {
  const { data } = useApp();
  const project = data.projects.find((item) => item.id === 'p-campus') || data.projects[0];
  const tasks = data.tasks.filter((task) => task.projectId === project?.id);
  const progress = project ? projectProgress(tasks) : 0;
  const finishedTask = tasks.find((task) => task.status === 'Completed');
  const nextTask = tasks.find((task) => task.status !== 'Completed');
  const finisher = finishedTask && data.users.find((user) => user.id === finishedTask.assigneeId);
  const nextOwner = nextTask && data.users.find((user) => user.id === nextTask.assigneeId);
  const showcaseMembers = project?.memberIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean) || [];
  return <div className="auth-layout">
    <main className="auth-panel">
      <Link to="/login" className="brand auth-brand"><span className="brand-mark"><CircleDot size={18} /></span><span><b>tasknest</b><small>PROJECT WORKSPACE</small></span></Link>
      <div className="auth-form-wrap">{children}</div>
      <div className="auth-footnote">{footer || <>By continuing, you agree to keep your team’s workspace respectful and focused.</>}</div>
    </main>
    <aside className="auth-aside">
      <div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" />
      <div className="auth-aside-copy"><span className="overline"><Sparkles size={14} /> TEAMWORK, WITH CLARITY</span><h2>Big projects feel smaller when everyone knows what’s next.</h2><p>One calm place for your team to plan, make progress and celebrate the work behind every milestone.</p></div>
      <div className="auth-art-card"><div className="auth-art-top"><span><i /> {project?.name || 'Team project'}</span><span className="auth-art-badge">IN PROGRESS</span></div><div className="auth-art-title">{nextTask?.title || 'Plan your next project step'}</div><div className="auth-art-sub">The team is moving steadily toward its next review.</div><div className="auth-art-progress"><span style={{ width: `${progress}%` }} /></div><div className="auth-art-metrics"><div><b>{progress}%</b><small>project progress</small></div><div className="avatar-stack">{showcaseMembers.slice(0, 4).map((member) => <span key={member.id} title={member.name}>{member.initials || member.name.slice(0, 1)}</span>)}{showcaseMembers.length > 4 && <span>+{showcaseMembers.length - 4}</span>}</div></div><div className="auth-art-divider" /><div className="auth-art-check"><span><Check size={13} /></span><div><b>{finishedTask?.title || 'First project milestone'}</b><small>{finisher ? `Completed by ${firstName(finisher.name)}` : 'Completed by your team'}</small></div><CheckCircle2 size={17} /></div><div className="auth-art-check upcoming"><span className="upcoming-dot"><ArrowUpRight size={12} /></span><div><b>{nextTask?.title || 'Share the first prototype'}</b><small>{nextOwner ? `Next up · ${firstName(nextOwner.name)}` : 'Ready when your team is'}</small></div><span className="auth-art-priority">NEXT</span></div></div>
      <div className="auth-aside-footer"><span>Built for student teams</span><span>Plan together <i /> Make progress <i /> Learn more</span></div>
    </aside>
  </div>;
}
