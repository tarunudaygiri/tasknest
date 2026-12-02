import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './context/AppContext';
import AppShell from './components/AppShell';
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const SignUpPage = lazy(() => import('./pages/auth/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const StudentDashboardPage = lazy(() => import('./pages/student/StudentDashboardPage'));
const LeaderDashboardPage = lazy(() => import('./pages/leader/LeaderDashboardPage'));
const FacultyDashboardPage = lazy(() => import('./pages/faculty/FacultyDashboardPage'));
const ProjectsPage = lazy(() => import('./pages/shared/ProjectsPage'));
const ProjectDetailsPage = lazy(() => import('./pages/shared/ProjectDetailsPage'));
const TasksPage = lazy(() => import('./pages/shared/TasksPage'));
const TaskDetailsPage = lazy(() => import('./pages/shared/TaskDetailsPage'));
const TeamPage = lazy(() => import('./pages/leader/TeamPage'));
const ProgressPage = lazy(() => import('./pages/shared/ProgressPage'));
const ContributionsPage = lazy(() => import('./pages/shared/ContributionsPage'));
const ActivityPage = lazy(() => import('./pages/shared/ActivityPage'));
const NotificationsPage = lazy(() => import('./pages/shared/NotificationsPage'));
const ProfilePage = lazy(() => import('./pages/shared/ProfilePage'));
const FacultyTeamsPage = lazy(() => import('./pages/faculty/FacultyTeamsPage'));
const EvidencePage = lazy(() => import('./pages/faculty/EvidencePage'));

function Deferred({ children }) {
  return <Suspense fallback={<div className="page-loading"><span className="loading-mark" />Loading workspace…</div>}>{children}</Suspense>;
}

function DashboardRoute() {
  const { currentUser } = useApp();
  const Page = currentUser.role === 'leader' ? LeaderDashboardPage : currentUser.role === 'faculty' ? FacultyDashboardPage : StudentDashboardPage;
  return <Deferred><Page /></Deferred>;
}

function RequireAuth({ children }) {
  const { currentUser } = useApp();
  return currentUser ? children : <Navigate to="/login" replace />;
}

function RequireRole({ roles, children }) {
  const { currentUser } = useApp();
  return roles.includes(currentUser?.role) ? children : <Navigate to="/app" replace />;
}

function HomeRedirect() {
  const { currentUser } = useApp();
  return currentUser ? <Navigate to="/app/overview" replace /> : <Navigate to="/login" replace />;
}

export default function App() {
  const { currentUser } = useApp();
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={currentUser ? <Navigate to="/app" replace /> : <Deferred><LoginPage /></Deferred>} />
      <Route path="/signup" element={currentUser ? <Navigate to="/app" replace /> : <Deferred><SignUpPage /></Deferred>} />
      <Route path="/forgot-password" element={<Deferred><ForgotPasswordPage /></Deferred>} />
      <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index element={<HomeRedirect />} />
        <Route path="overview" element={<DashboardRoute />} />
        <Route path="projects" element={<Deferred><ProjectsPage /></Deferred>} />
        <Route path="projects/:projectId" element={<Deferred><ProjectDetailsPage /></Deferred>} />
        <Route path="tasks" element={<Deferred><TasksPage /></Deferred>} />
        <Route path="tasks/:taskId" element={<Deferred><TaskDetailsPage /></Deferred>} />
        <Route path="team" element={<RequireRole roles={['leader']}><Deferred><TeamPage /></Deferred></RequireRole>} />
        <Route path="teams" element={<RequireRole roles={['faculty']}><Deferred><FacultyTeamsPage /></Deferred></RequireRole>} />
        <Route path="progress" element={<Deferred><ProgressPage /></Deferred>} />
        <Route path="contributions" element={<Deferred><ContributionsPage /></Deferred>} />
        <Route path="activity" element={<Deferred><ActivityPage /></Deferred>} />
        <Route path="notifications" element={<Deferred><NotificationsPage /></Deferred>} />
        <Route path="evidence" element={<RequireRole roles={['faculty', 'leader']}><Deferred><EvidencePage /></Deferred></RequireRole>} />
        <Route path="profile" element={<Deferred><ProfilePage /></Deferred>} />
        <Route path="*" element={<Navigate to="/app/overview" replace />} />
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
