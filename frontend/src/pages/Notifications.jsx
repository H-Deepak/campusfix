import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { fmt } from '../components.jsx';

export default function Notifications() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api('/api/notifications').then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const readAll = async () => { await api('/api/notifications/read', { method: 'PUT' }); load(); };
  return (
    <>
      <div className="head">
        <h2>Notifications</h2>
        <button className="btn sm" onClick={readAll}>Mark all as read</button>
      </div>
      {err && <div className="alert">{err}</div>}
      <div className="card">
        {list.length === 0 && <p className="muted">You're all caught up.</p>}
        {list.map((n) => (
          <div key={n.id} className={'notif' + (n.seen ? '' : ' unread')}>
            <span>{n.message}</span><small>{fmt(n.createdAt)}</small>
          </div>
        ))}
      </div>
    </>
  );
}
