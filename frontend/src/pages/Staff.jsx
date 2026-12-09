import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Badge, Stepper, fmt } from '../components.jsx';

export default function StaffTasks() {
  const [list, setList] = useState([]);
  const [notes, setNotes] = useState({});
  const [msg, setMsg] = useState('');
  const load = () => api('/api/staff/complaints').then(setList).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const update = async (c, status) => {
    try {
      await api(`/api/staff/complaints/${c.id}/status`, { method: 'PUT', body: { status, note: notes[c.id] || '' } });
      setMsg(`Complaint #${c.id} updated`); load();
    } catch (e) { setMsg(e.message); }
  };
  return (
    <>
      <div className="head"><h2>Assigned Tasks</h2></div>
      {msg && <div className="alert info" onClick={() => setMsg('')}>{msg}</div>}
      {list.length === 0 && <div className="card">No complaints assigned to you yet.</div>}
      <div className="grid">
        {list.map((c) => (
          <div className="card" key={c.id}>
            <div className="head">
              <h4>#{c.id} · {c.title}</h4>
              <span><Badge v={c.priority} /> <Badge v={c.status} /></span>
            </div>
            <p className="muted">{c.category} · reported by {c.student?.name} · {fmt(c.createdAt)}</p>
            <p>{c.description}</p>
            {c.imageUrl && <a href={c.imageUrl} target="_blank" rel="noreferrer"><img className="preview" src={c.imageUrl} alt="complaint" /></a>}
            <Stepper s={c.status} />
            {c.rating && <p className="note">Student rating: {'★'.repeat(c.rating)} {c.feedback}</p>}
            {c.status !== 'RESOLVED' && (
              <div className="row" style={{ marginTop: 10 }}>
                <input placeholder="Work note / resolution details" value={notes[c.id] || ''}
                  onChange={(e) => setNotes({ ...notes, [c.id]: e.target.value })} />
                {c.status === 'ASSIGNED' && <button className="btn sm ghost" onClick={() => update(c, 'IN_PROGRESS')}>Start Work</button>}
                <button className="btn sm" onClick={() => update(c, 'RESOLVED')}>Mark Resolved</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
