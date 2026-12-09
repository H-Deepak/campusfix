import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './auth.jsx';
import { api } from './api.js';
import { Home, PortalLogin, Register } from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { Submit, MyComplaints } from './pages/Student.jsx';
import { AdminComplaints, AdminStaff, Reports } from './pages/Admin.jsx';
import StaffTasks from './pages/Staff.jsx';
import Notifications from './pages/Notifications.jsx';

const NAV = {
  STUDENT: [['/dashboard', '📊', 'Dashboard'], ['/submit', '📝', 'Submit Complaint'], ['/my-complaints', '🔍', 'Track Complaints'], ['/notifications', '🔔', 'Notifications']],
  ADMIN: [['/dashboard', '📊', 'Dashboard'], ['/admin/complaints', '📋', 'Manage Complaints'], ['/admin/staff', '👷', 'Staff'], ['/admin/reports', '📈', 'Reports'], ['/notifications', '🔔', 'Notifications']],
  STAFF: [['/dashboard', '📊', 'Dashboard'], ['/staff/complaints', '🛠️', 'Assigned Tasks'], ['/notifications', '🔔', 'Notifications']]
};

function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const loc = useLocation();
  const [toast, setToast] = useState('');
  const lastCount = useRef(null);
  // Checks for new notifications every 10 seconds and pops up the newest one.
  useEffect(() => {
    if (!user) return undefined;
    const poll = () => api('/api/notifications').then((l) => {
      const unseen = l.filter((n) => !n.seen);
      setUnread(unseen.length);
      if (lastCount.current !== null && unseen.length > lastCount.current && unseen[0]) setToast(unseen[0].message);
      lastCount.current = unseen.length;
    }).catch(() => {});
    poll();
    const t = setInterval(poll, 10000);
    return () => clearInterval(t);
  }, [loc.pathname, user]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 8000);
    return () => clearTimeout(t);
  }, [toast]);
  if (!user) return <Navigate to={`/login/${(localStorage.getItem('lastRole') || 'student').toLowerCase()}`} replace />;
  return (
    <div className="app">
      <aside className={'sidebar' + (open ? ' open' : '')}>
        <div className="brand">🎓 CampusFix</div>
        <nav>
          {NAV[user.role].map(([to, icon, label]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => (isActive ? 'active' : '')}>
              <span>{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <button className="logout" onClick={logout}>⎋ Logout</button>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="burger" onClick={() => setOpen(!open)}>☰</button>
          <h3>Smart Campus Complaint Management</h3>
          <div className="who">
            <NavLink to="/notifications" className="bell">🔔{unread > 0 && <b>{unread}</b>}</NavLink>
            <div className="avatar">{user.name[0]}</div>
            <div><strong>{user.name}</strong><small>{user.role}</small></div>
          </div>
        </header>
        <main className="content"><Outlet /></main>
        {toast && <div className="toast" onClick={() => setToast('')}>🔔 {toast}</div>}
      </div>
    </div>
  );
}

const Only = ({ roles }) => {
  const { user } = useAuth();
  return roles.includes(user.role) ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/login/:role" element={<PortalLogin />} />
          <Route path="/register" element={<Register />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route element={<Only roles={['STUDENT']} />}>
              <Route path="/submit" element={<Submit />} />
              <Route path="/my-complaints" element={<MyComplaints />} />
            </Route>
            <Route element={<Only roles={['ADMIN']} />}>
              <Route path="/admin/complaints" element={<AdminComplaints />} />
              <Route path="/admin/staff" element={<AdminStaff />} />
              <Route path="/admin/reports" element={<Reports />} />
            </Route>
            <Route element={<Only roles={['STAFF']} />}>
              <Route path="/staff/complaints" element={<StaffTasks />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
