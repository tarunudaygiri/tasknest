import { useState } from 'react';
import { Check, ShieldCheck, UserRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import useCurrentUser from '../../hooks/useCurrentUser';
import { Avatar, Button, Card, CardHeading, Field, PageHeader, StatusBadge } from '../../components/Ui';

const roleName = { student: 'Student / team member', leader: 'Team leader', faculty: 'Faculty / guide' };

export default function ProfilePage() {
  const currentUser = useCurrentUser();
  const { updateProfile } = useApp();
  const [name, setName] = useState(currentUser.name);
  const [title, setTitle] = useState(currentUser.title || '');
  const [saved, setSaved] = useState(false);
  const submit = (event) => { event.preventDefault(); updateProfile({ name: name.trim(), title: title.trim() }); setSaved(true); setTimeout(() => setSaved(false), 2200); };
  return <>
    <PageHeader eyebrow="YOUR ACCOUNT" title="Profile" description="Keep your name and role clear for the people you collaborate with." />
    <div className="profile-page-grid"><Card className="profile-edit-card"><CardHeading title="Personal details" subtitle="Your profile is visible to your project teams" action={<UserRound size={16} className="heading-soft-icon" />} /><div className="profile-identity"><Avatar user={currentUser} size="xl" /><div><b>{currentUser.name}</b><StatusBadge tone={currentUser.role}>{roleName[currentUser.role]}</StatusBadge></div></div><form className="form-stack profile-form" onSubmit={submit}><Field label="Full name"><input value={name} onChange={(event) => setName(event.target.value)} maxLength={70} required /></Field><Field label="Email address"><input type="email" value={currentUser.email} disabled /></Field><Field label="Role"><input value={roleName[currentUser.role]} disabled /></Field><Field label="About / focus area"><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} placeholder="e.g. Product design" /></Field><div className="profile-form-bottom"><span className="profile-save-note">{saved && <><Check size={14} /> Saved to this browser</>}</span><Button type="submit">Save profile</Button></div></form></Card>
      <div className="profile-side-stack"><Card className="profile-workspace-card"><span className="profile-side-icon"><ShieldCheck size={18} /></span><div className="eyebrow">WORKSPACE ACCESS</div><h2>{roleName[currentUser.role]}</h2><p>Your navigation and project views are tailored to this demo role.</p><div className="profile-workspace-note"><span className="save-dot" /> Frontend demo account</div></Card><Card className="profile-data-card"><CardHeading title="Your data" subtitle="Stored on this device" /><p>Project changes, comments, activity and notifications are saved in local browser storage. Sign in on another browser to see a separate demo workspace.</p><div className="profile-data-meta"><span>Account email</span><b>{currentUser.email}</b></div><div className="profile-data-meta"><span>Current role</span><b>{roleName[currentUser.role]}</b></div></Card></div>
    </div>
  </>;
}
