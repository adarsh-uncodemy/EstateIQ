import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api, inr, thisMonth, useAreas } from '../api';

const COLORS = ['#ff5421', '#e11d48', '#6366f1', '#0284c7', '#f59e0b', '#65a30d', '#9333ea', '#ea580c'];

export default function Trends() {
  const { areas, reload, loading } = useAreas();
  const [sel, setSel] = useState(null);
  const [p, setP] = useState({ id: '', month: thisMonth(), price: '' });
  const [msg, setMsg] = useState('');
  const chosen = sel || areas.slice(0, 3).map((a) => a._id);
  const toggle = (id) => setSel(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);
  const picked = areas.filter((a) => chosen.includes(a._id));
  const months = [...new Set(picked.flatMap((a) => a.history.map((h) => h.month)))].sort();
  const data = months.map((m) => {
    const row = { month: m };
    picked.forEach((a) => { const h = a.history.find((x) => x.month === m); if (h) row[a._id] = h.price; });
    return row;
  });

  async function addPoint(e) {
    e.preventDefault(); setMsg('');
    const id = p.id || areas[0]?._id;
    if (!id) { setMsg('Add an area first on the Compare areas page.'); return; }
    try { await api(`/areas/${id}/price`, { method: 'POST', body: { month: p.month, price: p.price } }); setMsg('Saved.'); setP({ ...p, price: '' }); reload(); }
    catch (x) { setMsg(x.message); }
  }

  return (
    <>
      <h1>Property price trend</h1>
      <p className="sub">Price per sq ft over time. Pick the areas you want to see on the chart.</p>
      {!loading && !areas.length && <div className="card empty"><b>No areas yet.</b><p>Add an area on the Compare areas page first.</p></div>}
      <div className="chips">
        {areas.map((a, i) => (
          <label key={a._id} className={'pick' + (chosen.includes(a._id) ? ' on' : '')}>
            <input type="checkbox" checked={chosen.includes(a._id)} onChange={() => toggle(a._id)} />
            <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />{a.name}, {a.city}
          </label>
        ))}
      </div>
      <div className="card chart">
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={data} margin={{ left: 10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} domain={['auto', 'auto']} />
            <Tooltip formatter={(v) => inr(v)} /><Legend />
            {picked.map((a) => <Line key={a._id} type="monotone" dataKey={a._id} name={a.name} stroke={COLORS[areas.indexOf(a) % COLORS.length]} strokeWidth={2.5} dot={false} connectNulls />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <form className="card grid" onSubmit={addPoint}>
        <h3 className="wide">Add a price point</h3>
        <select value={p.id} onChange={(e) => setP({ ...p, id: e.target.value })}>{areas.map((a) => <option key={a._id} value={a._id}>{a.name}, {a.city}</option>)}</select>
        <input type="month" required value={p.month} onChange={(e) => setP({ ...p, month: e.target.value })} />
        <input type="number" min="1" placeholder="Price per sq ft (₹)" required value={p.price} onChange={(e) => setP({ ...p, price: e.target.value })} />
        <button className="btn">Save</button>
        {msg && <p className="note wide">{msg}</p>}
      </form>
    </>
  );
}
