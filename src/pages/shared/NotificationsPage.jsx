import { Link } from 'react-router-dom';
import { ArrowRight, Bell, BellOff, Check, CheckCheck, Clock3, FileUp, FolderKanban, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Card, CardHeading, PageHeader } from '../../components/Ui';
import { relativeTime } from '../../utils/metrics';

const iconFor = (type) => ({ assigned: UserPlus, deadline: Clock3, overdue: BellOff, completed: CheckCheck, evidence: FileUp, project: FolderKanban }[type] || Bell);

export default function NotificationsPage() {
  const { data, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();
  const notices = data.notifications.filter((notice) => notice.userId === currentUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unread = notices.filter((notice) => !notice.read).length;
  return <>
    <PageHeader eyebrow="UPDATES" title="Notifications" description="Stay close to task assignments, deadlines and the moments your team moves forward." actions={!!unread && <Button variant="subtle" onClick={markAllNotificationsRead}><Check size={15} /> Mark all as read</Button>} />
    <Card className="notifications-card"><CardHeading title="Recent updates" subtitle={unread ? `${unread} unread` : 'Everything is up to date'} action={<Bell size={16} className="heading-soft-icon" />} />{notices.length ? <div className="notification-list-page">{notices.map((notice) => { const Icon = iconFor(notice.type); return <div className={`notification-page-row ${!notice.read ? 'notification-page-unread' : ''}`} key={notice.id}><span className={`notification-page-icon notification-${notice.type}`}><Icon size={17} /></span><div className="notification-page-copy"><b>{notice.title}</b><p>{notice.body}</p><small>{relativeTime(notice.createdAt)}</small></div>{!notice.read && <span className="notification-unread-label">NEW</span>}<button className="notification-mark-read" title={notice.read ? 'Read' : 'Mark as read'} disabled={notice.read} onClick={() => markNotificationRead(notice.id)}>{notice.read ? <Check size={15} /> : <span />}</button><Link className="table-arrow" to={notice.href || '/app/overview'} onClick={() => markNotificationRead(notice.id)} aria-label="Open notification"><ArrowRight size={15} /></Link></div>; })}</div> : <div className="notifications-empty"><span><Bell size={22} /></span><h3>You’re all caught up</h3><p>New task assignments and team updates will show here.</p></div>}</Card>
  </>;
}
