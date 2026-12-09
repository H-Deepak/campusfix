import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, Stepper, STEPS, fmt } from '../components.jsx';

const CATS = ['Electrical', 'Plumbing', 'Network / Wi-Fi', 'Hostel', 'Classroom', 'Cleanliness', 'Transport', 'Other'];

export function Submit() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', category: CATS[0], priority: 'MEDIUM', description: '' });
  const [img, setImg] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (img) fd.append('image', img);
    try {
      await api('/api/student/complaints', { method: 'POST', form: fd });
      nav('/my-complaints');
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <>
      <div className="head"><h2>Submit a Complaint</h2></div>
      <form className="card form" onSubmit={submit}>
        <label>Title</label>
        <input required value={f.title} onChange={set('title')} placeholder="e.g. Fan not working in Room 204" />
        <div className="row">
          <div><label>Category</label><select value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label>Priority</label><select value={f.priority} onChange={set('priority')}>{['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => <option key={p}>{p}</option>)}</select></div>
        </div>
        <label>Description</label>
        <textarea required rows="5" value={f.description} onChange={set('description')} placeholder="Describe the problem and its location" />
        <label>Photo (optional, max 5 MB)</label>
        <input type="file" accept="image/*" onChange={(e) => setImg(e.target.files[0] || null)} />
        {img && <img className="preview" src={URL.createObjectURL(img)} alt="preview" />}
        {err && <div className="alert">{err}</div>}
        <button className="btn" disabled={busy}>{busy ? 'Submitting…' : 'Submit Complaint'}</button>
      </form>
    </>
  );
}

function Feedback({ c, done }) {
  const [r, setR] = useState(5);
  const [t, setT] = useState('');
  const [err, setErr] = useState('');
  const send = async () => {
    try { await api(`/api/student/complaints/${c.id}/feedback`, { method: 'POST', body: { rating: r, comments: t } }); done(); }
    catch (e) { setErr(e.message); }
  };
  return (
    <div className="fb">
      <b>Rate the resolution</b>
      <div className="row">
        <select value={r} onChange={(e) => setR(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
        </select>
        <input placeholder="Comments (optional)" value={t} onChange={(e) => setT(e.target.value)} />
        <button className="btn sm" onClick={send}>Submit</button>
      </div>
      {err && <div className="alert">{err}</div>}
    </div>
  );
}

export function MyComplaints() {
  const [list, setList] = useState([]);
  const [f, setF] = useState('');
  const [err, setErr] = useState('');
  const load = () => api('/api/student/complaints').then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const shown = list.filter((c) => !f || c.status === f);
  return (
    <>
      <div className="head">
        <h2>Track Complaints</h2>
        <select value={f} onChange={(e) => setF(e.target.value)}>
          <option value="">All statuses</option>
          {STEPS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>
      {err && <div className="alert">{err}</div>}
      {shown.length === 0 && <div className="card">No complaints found.</div>}
      <div className="grid">
        {shown.map((c) => (
          <div className="card" key={c.id}>
            <div className="head">
              <h4>#{c.id} · {c.title}</h4>
              <span><Badge v={c.priority} /> <Badge v={c.status} /></span>
            </div>
            <p className="muted">{c.category} · submitted {fmt(c.createdAt)}</p>
            <p>{c.description}</p>
            <Stepper s={c.status} />
            {c.assignedTo && <p>👷 Assigned to <b>{c.assignedTo.name}</b></p>}
            {c.resolutionNote && <p className="note">📝 {c.resolutionNote}</p>}
            {c.imageUrl && <a href={c.imageUrl} target="_blank" rel="noreferrer"><img className="preview" src={c.imageUrl} alt="complaint" /></a>}
            {c.status === 'RESOLVED' && (c.rating
              ? <p className="note">Your rating: {'★'.repeat(c.rating)} {c.feedback && `— ${c.feedback}`}</p>
              : <Feedback c={c} done={load} />)}
          </div>
        ))}
      </div>
    </>
  );
}
