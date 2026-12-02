import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, BookOpenCheck, BriefcaseBusiness, ChartNoAxesCombined, CheckSquare2,
  ChevronDown, CircleUserRound, FolderKanban, GraduationCap, LayoutDashboard, LogOut,
  Menu, MessageSquareText, Search, Settings2, ShieldCheck, UsersRound, X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar, IconButton } from './Ui';
import { firstName, formatDate, relativeTime } from '../utils/metrics';

const roleCopy = { student: 'Student workspace', leader: 'Team workspace', faculty: 'Faculty workspace' };
const roleLabels = { student: 'Student member', leader: 'Team leader', faculty: 'Faculty guide' };

function getNavigation(role) {
  if (role === 'faculty') return [
    { label: 'Overview', to: '/app/overview', icon: LayoutDashboard },
    { label: 'Teams & projects', to: '/app/teams', icon: UsersRound },
    { label: 'Project monitoring', to: '/app/projects', icon: FolderKanban },
    { label: 'Progress', to: '/app/progress', icon: ChartNoAxesCombined },
    { label: 'Contributions', to: '/app/contributions', icon: BookOpenCheck },
    { label: 'Evidence', to: '/app/evidence', icon: ShieldCheck },
    { label: 'Activity history', to: '/app/activity', icon: Activity },
    { label: 'Notifications', to: '/app/notifications', icon: Bell },
    { label: 'Profile', to: '/app/profile', icon: CircleUserRound },
  ];
  if (role === 'leader') return [
    { label: 'Overview', to: '/app/overview', icon: LayoutDashboard },
    { label: 'Projects', to: '/app/projects', icon: FolderKanban },
    { label: 'Team management', to: '/app/team', icon: UsersRound },
    { label: 'Task board', to: '/app/tasks', icon: CheckSquare2 },
    { label: 'Progress', to: '/app/progress', icon: ChartNoAxesCombined },
    { label: 'Contributions', to: '/app/contributions', icon: BookOpenCheck },
    { label: 'Evidence', to: '/app/evidence', icon: ShieldCheck },
    { label: 'Activity history', to: '/app/activity', icon: Activity },
    { label: 'Notifications', to: '/app/notifications', icon: Bell },
    { label: 'Profile', to: '/app/profile', icon: CircleUserRound },
  ];
  return [
    { label: 'Overview', to: '/app/overview', icon: LayoutDashboard },
    { label: 'My projects', to: '/app/projects', icon: FolderKanban },
    { label: 'My tasks', to: '/app/tasks', icon: CheckSquare2 },
    { label: 'My progress', to: '/app/progress', icon: ChartNoAxesCombined },
    { label: 'Contributions', to: '/app/contributions', icon: BookOpenCheck },
    { label: 'Activity history', to: '/app/activity', icon: Activity },
    { label: 'Notifications', to: '/app/notifications', icon: Bell },
    { label: 'Profile', to: '/app/profile', icon: CircleUserRound },
  ];
}

export default function AppShell() {
  const { data, currentUser, signOut, markNotificationRead } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const nav = getNavigation(currentUser.role);
  const unread = data.notifications.filter((notice) => notice.userId === currentUser.id && !notice.read).length;
  const notices = data.notifications.filter((notice) => notice.userId === currentUser.id).slice(0, 4);
  const currentLabel = nav.find((item) => location.pathname === item.to)?.label || (location.pathname.includes('/projects/') ? 'Project details' : location.pathname.includes('/tasks/') ? 'Task details' : 'Workspace');

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/app/tasks?search=${encodeURIComponent(search)}`);
    setSearch('');
  };

  const closeMenus = () => { setMenuOpen(false); setProfileOpen(false); setNoticeOpen(false); };

  return <div className="app-frame">
    {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <Link to="/app/overview" className="brand" onClick={closeMenus}><span className="brand-mark"><FolderKanban size={18} /></span><span><b>tasknest</b><small>PROJECT WORKSPACE</small></span></Link>
      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace-switch"><span className="workspace-symbol"><BriefcaseBusiness size={15} /></span><span><b>{roleCopy[currentUser.role]}</b><small>Academic year 2025–26</small></span><ChevronDown size={14} /></div>
      <nav className="side-nav" aria-label="Main navigation">
        {nav.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/app/overview'} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`} onClick={() => setMenuOpen(false)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{label === 'Notifications' && unread > 0 && <i className="nav-count">{unread}</i>}</NavLink>)}
      </nav>
      <div className="sidebar-bottom"><div className="storage-status"><span className="save-dot" /><span><b>Saved in this browser</b><small>Local demo workspace</small></span></div><button className="sidebar-user" onClick={() => { navigate('/app/profile'); setMenuOpen(false); }}><Avatar user={currentUser} /><span><b>{currentUser.name}</b><small>{roleLabels[currentUser.role]}</small></span><Settings2 size={16} /></button></div>
    </aside>

    <div className="main-column">
      <header className="topbar">
        <IconButton label={menuOpen ? 'Close navigation' : 'Open navigation'} className="mobile-menu-button" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</IconButton>
        <div className="topbar-crumb"><span>Workspace</span><span className="crumb-slash">/</span><b>{currentLabel}</b></div>
        <div className="topbar-actions">
          <form className="global-search" onSubmit={submitSearch}><Search size={16} /><input aria-label="Search tasks" placeholder="Search tasks, projects…" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>↵</kbd></form>
          <div className="popover-anchor">
            <IconButton label="Notifications" className={`top-icon ${noticeOpen ? 'top-icon-active' : ''}`} onClick={() => { setNoticeOpen((open) => !open); setProfileOpen(false); }}><Bell size={18} />{unread > 0 && <i className="unread-dot" />}</IconButton>
            {noticeOpen && <div className="popover notification-popover"><div className="popover-heading"><div><b>Notifications</b><small>{unread ? `${unread} unread` : 'You’re all caught up'}</small></div><Link to="/app/notifications" onClick={() => setNoticeOpen(false)}>View all</Link></div>{notices.length ? notices.map((notice) => <Link key={notice.id} to={notice.href || '/app/notifications'} className={`popover-notice ${!notice.read ? 'notice-unread' : ''}`} onClick={() => { markNotificationRead(notice.id); setNoticeOpen(false); }}><span className={`notice-mark notice-${notice.type}`}><Bell size={14} /></span><span><b>{notice.title}</b><small>{notice.body}</small><em>{relativeTime(notice.createdAt)}</em></span></Link>) : <div className="popover-empty">No notifications yet.</div>}</div>}
          </div>
          <div className="popover-anchor">
            <button className="profile-trigger" onClick={() => { setProfileOpen((open) => !open); setNoticeOpen(false); }}><Avatar user={currentUser} size="sm" /><span className="profile-trigger-copy"><b>{firstName(currentUser.name)}</b><small>{roleLabels[currentUser.role]}</small></span><ChevronDown size={14} /></button>
            {profileOpen && <div className="popover profile-popover"><div className="profile-popover-head"><Avatar user={currentUser} /><span><b>{currentUser.name}</b><small>{currentUser.email}</small></span></div><Link to="/app/profile" onClick={() => setProfileOpen(false)}><CircleUserRound size={15} /> My profile</Link><button onClick={() => { signOut(); navigate('/login'); }}><LogOut size={15} /> Sign out of demo</button></div>}
          </div>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
      <footer className="app-footer"><span>TaskNest</span><span>Designed for teams that learn together</span><span>{formatDate(new Date().toISOString())}</span></footer>
    </div>
  </div>;
}
