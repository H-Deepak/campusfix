import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export const STEPS = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];
export const COLORS = { PENDING: '#f59e0b', ASSIGNED: '#3b82f6', IN_PROGRESS: '#8b5cf6', RESOLVED: '#10b981' };
const PALETTE = ['#2563eb', '#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#ec4899', '#84cc16', '#64748b'];

export const fmt = (d) => (d ? new Date(d).toLocaleString() : '');
export const toRows = (m = {}) => Object.entries(m).map(([name, value]) => ({ name, value }));

export const Badge = ({ v }) => <span className={'badge ' + v}>{String(v).replace('_', ' ')}</span>;

export const Stat = ({ label, value, color = '#2563eb' }) => (
  <div className="card stat" style={{ borderLeftColor: color }}>
    <small>{label}</small>
    <h2>{value}</h2>
  </div>
);

export function Stepper({ s }) {
  const i = STEPS.indexOf(s);
  return (
    <div className="stepper">
      {STEPS.map((x, k) => (
        <div key={x} className={'step' + (k <= i ? ' done' : '')}>
          <i>{k <= i ? '✓' : k + 1}</i><span>{x.replace('_', ' ')}</span>
        </div>
      ))}
    </div>
  );
}

export function PieBox({ title, map }) {
  const rows = toRows(map);
  return (
    <div className="card">
      <h4>{title}</h4>
      {rows.length === 0 ? <p className="muted">No data yet</p> : (
        <div style={{ height: 260 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} label>
                {rows.map((r, i) => <Cell key={r.name} fill={COLORS[r.name] || PALETTE[i % PALETTE.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="legend">
        {rows.map((r, i) => (
          <span key={r.name}><b style={{ background: COLORS[r.name] || PALETTE[i % PALETTE.length] }} />{r.name.replace('_', ' ')}</span>
        ))}
      </div>
    </div>
  );
}

export function BarBox({ title, map }) {
  const rows = toRows(map);
  return (
    <div className="card">
      <h4>{title}</h4>
      {rows.length === 0 ? <p className="muted">No data yet</p> : (
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis allowDecimals={false} fontSize={11} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
