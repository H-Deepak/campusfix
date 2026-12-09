import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Badge, Stat, PieBox, BarBox, STEPS, COLORS, fmt } from '../components.jsx';

export function AdminComplaints() {
  const [list, setList] = useState([]);
  const [staff, setStaff] = useState([]);
  const [pick, setPick] = useState({});
  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => Promise.all([api('/api/admin/complaints'), api('/api/admin/staff')])
    .then(([a, b]) => { setList(a); setStaff(b); }).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const assign = async (c) => {
    if (!pick[c.id]) return setMsg('Choose a staff member first');
    try {
      await api(`/api/admin/complaints/${c.id}/assign`, { method: 'PUT', body: { staffId: pick[c.id] } });
      setMsg(`Complaint #${c.id} assigned`); load();
    } catch (e) { setMsg(e.message); }
  };
  const shown = list.filter((c) => (!st || c.status === st) &&
    (`${c.title} ${c.category} ${c.student?.name}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <div className="head">
        <h2>Manage Complaints</h2>
        <div className="row">
          <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={st} onChange={(e) => setSt(e.target.value)}>
            <option value="">All statuses</option>
            {STEPS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>
      {msg && <div className="alert info" onClick={() => setMsg('')}>{msg}</div>}
      <div className="card table-wrap">
        <table>
          <thead><tr><th>#</th><th>Complaint</th><th>Student</th><th>Priority</th><th>Status</th><th>Assigned to</th><th>Assign</th></tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan="7" className="muted">No complaints found.</td></tr>}
            {shown.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td><b>{c.title}</b><br /><small className="muted">{c.category} · {fmt(c.createdAt)}</small>
                  {c.imageUrl && <><br /><a href={c.imageUrl} target="_blank" rel="noreferrer">View photo</a></>}</td>
                <td>{c.student?.name}</td>
                <td><Badge v={c.priority} /></td>
                <td><Badge v={c.status} /></td>
                <td>{c.assignedTo ? c.assignedTo.name : '—'}</td>
                <td>
                  {c.status === 'RESOLVED' ? <span className="muted">Closed</span> : (
                    <div className="row">
                      <select value={pick[c.id] || ''} onChange={(e) => setPick({ ...pick, [c.id]: e.target.value })}>
                        <option value="">Select staff</option>
                        {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <button className="btn sm" onClick={() => assign(c)}>Assign</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState('');
  const load = () => api('/api/admin/staff').then(setStaff).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault();
    try {
      await api('/api/admin/staff', { method: 'POST', body: f });
      setF({ name: '', email: '', password: '' }); setMsg('Staff member added'); load();
    } catch (x) { setMsg(x.message); }
  };
  return (
    <>
      <div className="head"><h2>Staff Members</h2></div>
      {msg && <div className="alert info" onClick={() => setMsg('')}>{msg}</div>}
      <div className="grid g2">
        <form className="card form" onSubmit={add}>
          <h4>Add staff</h4>
          <label>Name</label><input required value={f.name} onChange={set('name')} />
          <label>Email</label><input type="email" required value={f.email} onChange={set('email')} />
          <label>Password (min 6)</label><input type="password" required minLength={6} value={f.password} onChange={set('password')} />
          <button className="btn">Add Staff</button>
        </form>
        <div className="card table-wrap">
          <h4>Current staff</h4>
          <table>
            <thead><tr><th>Name</th><th>Email</th></tr></thead>
            <tbody>{staff.map((s) => <tr key={s.id}><td>{s.name}</td><td>{s.email}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function Reports() {
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/api/admin/reports').then(setR).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="alert">{err}</div>;
  if (!r) return <p>Loading…</p>;
  return (
    <>
      <div className="head"><h2>Reports &amp; Analytics</h2></div>
      <div className="grid g5">
        <Stat label="Total complaints" value={r.total} />
        <Stat label="Resolution rate" value={`${r.resolutionRate}%`} color={COLORS.RESOLVED} />
        <Stat label="Avg. resolution time" value={`${r.avgResolutionHours} h`} color={COLORS.IN_PROGRESS} />
        <Stat label="Avg. rating" value={`${r.avgRating} ★`} color={COLORS.PENDING} />
        <Stat label="Feedback received" value={r.feedbackCount} color={COLORS.ASSIGNED} />
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <PieBox title="By status" map={r.byStatus} />
        <PieBox title="By priority" map={r.byPriority} />
        <BarBox title="By category" map={r.byCategory} />
        <BarBox title="Resolved by staff" map={r.resolvedByStaff} />
      </div>
    </>
  );
}
