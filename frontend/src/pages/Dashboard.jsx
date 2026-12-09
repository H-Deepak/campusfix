import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Stat, Badge, PieBox, BarBox, COLORS, fmt } from '../components.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/api/dashboard/stats').then(setS).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="alert">{err}</div>;
  if (!s) return <p>Loading…</p>;
  return (
    <>
      <div className="head"><h2>Hello, {user.name} 👋</h2></div>
      <div className="grid g5">
        <Stat label="Total" value={s.total} />
        <Stat label="Pending" value={s.PENDING} color={COLORS.PENDING} />
        <Stat label="Assigned" value={s.ASSIGNED} color={COLORS.ASSIGNED} />
        <Stat label="In Progress" value={s.IN_PROGRESS} color={COLORS.IN_PROGRESS} />
        <Stat label="Resolved" value={s.RESOLVED} color={COLORS.RESOLVED} />
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <PieBox title="Complaints by status" map={s.byStatus} />
        <BarBox title="Complaints by category" map={s.byCategory} />
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h4>Recent complaints</h4>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {s.recent.length === 0 && <tr><td colSpan="6" className="muted">Nothing here yet.</td></tr>}
              {s.recent.map((c) => (
                <tr key={c.id}><td>{c.id}</td><td>{c.title}</td><td>{c.category}</td><td><Badge v={c.priority} /></td><td><Badge v={c.status} /></td><td>{fmt(c.createdAt)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
