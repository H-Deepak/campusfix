import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const PORTALS = {
  STUDENT: { icon: '🎓', name: 'Student Portal', tag: 'Post a complaint and track it until it is solved.', color: '#2563eb' },
  STAFF: { icon: '🛠️', name: 'Staff Portal', tag: 'See the complaints assigned to you and rectify them.', color: '#0891b2' },
  ADMIN: { icon: '🛡️', name: 'Admin Portal', tag: 'Analyse complaints and assign them to staff.', color: '#4338ca' }
};
const DEMO = { STAFF: ['staff@campusfix.com', 'staff123'], ADMIN: ['admin@campusfix.com', 'admin123'] };

function Shell({ role = 'STUDENT', title, sub, children }) {
  const p = PORTALS[role];
  return (
    <div className="auth">
      <div className="auth-art" style={{ '--c': p.color }}>
        <h1>{p.icon} {p.name}</h1>
        <p>{p.tag}</p>
        <Link to="/" className="back">← All portals</Link>
      </div>
      <div className="auth-card">
        <h2>{title}</h2>
        <p className="muted">{sub}</p>
        {children}
      </div>
    </div>
  );
}

export function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return (
    <div className="home">
      <h1>🎓 CampusFix</h1>
      <p>Smart Campus Complaint Management System</p>
      <div className="portals">
        {Object.entries(PORTALS).map(([r, p]) => (
          <Link key={r} to={`/login/${r.toLowerCase()}`} className="portal" style={{ '--c': p.color }}>
            <span>{p.icon}</span>
            <h3>{p.name}</h3>
            <p>{p.tag}</p>
            <b>Login →</b>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function PortalLogin() {
  const { role: param } = useParams();
  const role = (param || '').toUpperCase();
  if (!PORTALS[role]) return <Navigate to="/" replace />;
  return <LoginForm key={role} role={role} />;
}

function LoginForm({ role }) {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const s = await api('/api/auth/login', { method: 'POST', body: f });
      if (s.user.role !== role) {
        setErr(`This is a ${s.user.role.toLowerCase()} account. Please use the ${s.user.role.toLowerCase()} login page.`);
      } else { login(s); nav('/dashboard'); }
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const others = Object.keys(PORTALS).filter((r) => r !== role);
  return (
    <Shell role={role} title={`${PORTALS[role].name} Login`} sub="Sign in to continue">
      <form onSubmit={submit}>
        <label>Email</label>
        <input type="email" required value={f.email} onChange={set('email')} placeholder="you@college.edu" />
        <label>Password</label>
        <input type="password" required value={f.password} onChange={set('password')} placeholder="••••••••" />
        {err && <div className="alert">{err}</div>}
        <button className="btn full" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
      </form>
      {role === 'STUDENT' ? (
        <p className="muted">New student? <Link to="/register">Create an account</Link></p>
      ) : (
        <div className="demo">
          <b>Demo {role.toLowerCase()} account</b><br />
          {DEMO[role][0]} / {DEMO[role][1]}<br />
          <button type="button" className="btn sm ghost" style={{ marginTop: 8 }}
            onClick={() => setF({ email: DEMO[role][0], password: DEMO[role][1] })}>Fill demo login</button>
        </div>
      )}
      <p className="muted other">
        Other portals: {others.map((r) => <Link key={r} to={`/login/${r.toLowerCase()}`}>{PORTALS[r].name}</Link>)}
      </p>
    </Shell>
  );
}

export function Register() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      login(await api('/api/auth/register', { method: 'POST', body: f }));
      nav('/dashboard');
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <Shell role="STUDENT" title="Student Registration" sub="Create your account to post complaints">
      <form onSubmit={submit}>
        <label>Full name</label>
        <input required value={f.name} onChange={set('name')} placeholder="Your name" />
        <label>Email</label>
        <input type="email" required value={f.email} onChange={set('email')} placeholder="you@college.edu" />
        <label>Password (min 6 characters)</label>
        <input type="password" required minLength={6} value={f.password} onChange={set('password')} />
        {err && <div className="alert">{err}</div>}
        <button className="btn full" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login/student">Sign in</Link></p>
    </Shell>
  );
}
