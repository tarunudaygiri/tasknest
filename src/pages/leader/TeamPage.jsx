import { useMemo, useState } from 'react';
import { UserPlus, UsersRound, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, Button, Card, CardHeading, Modal, PageHeader, ProgressBar } from '../../components/Ui';
import { contributionCounts, memberProgress, projectProgress } from '../../utils/metrics';

export default function TeamPage() {
  const { data, currentUser, addTeamMember, removeTeamMember } = useApp();
  const projects = data.projects.filter((project) => project.ownerId === currentUser.id);
  const [selected, setSelected] = useState(projects[0]?.id || '');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteId, setInviteId] = useState('');
  const project = projects.find((item) => item.id === selected) || projects[0];
  const tasks = project ? data.tasks.filter((task) => task.projectId === project.id) : [];
  const members = useMemo(() => project?.memberIds.map((id) => data.users.find((user) => user.id === id)).filter(Boolean) || [], [project, data.users]);
  const candidates = data.users.filter((user) => user.role === 'student' && !project?.memberIds.includes(user.id));

  const invite = (event) => { event.preventDefault(); if (!inviteId || !project) return; addTeamMember(project.id, inviteId); setShowInvite(false); setInviteId(''); };
  const remove = (member) => { if (window.confirm(`Remove ${member.name} from ${project.name}? Tasks currently assigned to them will return to you.`)) removeTeamMember(project.id, member.id); };

  return <>
    <PageHeader eyebrow="TEAM MANAGEMENT" title="Your team" description="Keep the right people in the loop and see how their work is progressing." actions={<Button onClick={() => setShowInvite(true)} disabled={!project}><UserPlus size={16} /> Add member</Button>} />
    <Card className="team-project-select"><div><span className="field-eyebrow">PROJECT</span><select value={project?.id || ''} onChange={(event) => setSelected(event.target.value)} aria-label="Select project">{projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div><div className="team-project-progress"><span>Project progress</span><b>{project ? projectProgress(tasks) : 0}%</b><ProgressBar value={project ? projectProgress(tasks) : 0} /></div></Card>
    {project ? <><div className="team-summary-grid"><Card className="team-summary"><span className="summary-icon summary-violet"><UsersRound size={17} /></span><span><small>TEAM MEMBERS</small><b>{members.length}</b><em>including you</em></span></Card><Card className="team-summary"><span className="summary-icon summary-blue"><span className="summary-dot" /></span><span><small>ACTIVE TASKS</small><b>{tasks.filter((task) => task.status === 'In Progress').length}</b><em>in progress right now</em></span></Card><Card className="team-summary"><span className="summary-icon summary-green"><span className="summary-check">✓</span></span><span><small>COMPLETED</small><b>{tasks.filter((task) => task.status === 'Completed').length}</b><em>tasks finished</em></span></Card></div>
      <Card className="team-roster-card"><CardHeading title="Project roster" subtitle={`${project.name} · ${members.length} people`} action={<span className="team-roster-note">Team changes save automatically</span>} />
        <div className="team-roster">{members.map((member) => {
          const assigned = tasks.filter((task) => task.assigneeId === member.id);
          const contribution = contributionCounts(data.activity.filter((item) => item.projectId === project.id), tasks, member.id);
          const percent = memberProgress(tasks, member.id);
          return <div className="roster-member" key={member.id}><div className="roster-person"><Avatar user={member} size="lg" /><div><b>{member.name}</b><small>{member.id === project.ownerId ? 'Team leader' : member.title || 'Student member'}</small>{member.email && <small className="roster-email">{member.email}</small>}</div></div><div className="roster-progress"><div><span>Member progress</span><b>{percent}%</b></div><ProgressBar value={percent} color={member.color || 'violet'} /></div><div className="roster-stats"><span><b>{assigned.length}</b> assigned</span><span><b>{contribution.completed}</b> done</span><span><b>{contribution.activities}</b> updates</span></div>{member.id !== project.ownerId && <button className="roster-remove" aria-label={`Remove ${member.name}`} title="Remove member" onClick={() => remove(member)}><X size={16} /></button>}</div>;
        })}</div>
      </Card>
    </> : <Card className="team-empty"><UsersRound size={24} /><h2>No project team yet</h2><p>Create a project first, then add your teammates here.</p></Card>}
    {showInvite && project && <Modal title="Add a team member" description={`Invite a student to join ${project.name}.`} onClose={() => setShowInvite(false)}><form className="form-stack" onSubmit={invite}><label className="field"><span>Student member</span><select value={inviteId} onChange={(event) => setInviteId(event.target.value)} required><option value="">Choose a student</option>{candidates.map((user) => <option key={user.id} value={user.id}>{user.name} · {user.email}</option>)}</select></label>{!candidates.length && <div className="inline-empty">All demo student accounts are already on this team.</div>}<div className="form-actions"><Button variant="subtle" onClick={() => setShowInvite(false)}>Cancel</Button><Button type="submit" disabled={!inviteId}><UserPlus size={15} /> Add member</Button></div></form></Modal>}
  </>;
}
