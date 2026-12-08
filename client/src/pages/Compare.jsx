import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';
import { api, inr, useAreas } from '../api';

const METRICS = {
  pricePerSqft: ['Price per sq ft', (v) => inr(v)],
  grossYield: ['Gross rental yield', (v) => v + '%'],
  change12m: ['12-month price change', (v) => (v == null ? 'No data' : v + '%')],
};
const BLANK = { name: '', city: '', pricePerSqft: '', rentPerSqft: '', priceYearAgo: '' };
const pctCell = (v) => (v == null ? '-' : (v > 0 ? '+' : '') + v + '%');

export default function Compare() {
  const { areas, reload, error, loading } = useAreas();
  const [city, setCity] = useState('All');
  const [metric, setMetric] = useState('pricePerSqft');
  const [f, setF] = useState(BLANK);
  const [err, setErr] = useState('');
  const cities = useMemo(() => [...new Set(areas.map((a) => a.city))], [areas]);
  const activeCity = cities.includes(city) ? city : 'All';
  const rows = areas.filter((a) => activeCity === 'All' || a.city === activeCity);
  const bestYield = Math.max(0, ...rows.map((a) => a.grossYield));
  const fmt = METRICS[metric][1];
  const hasSamples = areas.some((a) => a.source === 'sample');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function add(e) {
    e.preventDefault(); setErr('');
    try { await api('/areas', { method: 'POST', body: f }); setF(BLANK); reload(); } catch (x) { setErr(x.message); }
  }
  const remove = async (a) => { if (confirm(`Remove ${a.name}?`)) { await api(`/areas/${a._id}`, { method: 'DELETE' }).catch((x) => setErr(x.message)); reload(); } };
  const clearSamples = async () => { if (confirm('Remove all sample areas? Areas you added stay.')) { await api('/areas/samples/all', { method: 'DELETE' }).catch((x) => setErr(x.message)); reload(); } };

  return (
    <>
      <section className="hero">
        <h2>Know the market before you invest.</h2>
        <p>Compare property prices across areas, see how rents and prices have moved, and work out what an investment could return.</p>
        <div className="row">
          <Link className="btn" to="/returns">Analyse an investment</Link>
          <Link className="btn ghost" to="/trends">See price trends</Link>
        </div>
      </section>
      <div className="tiles">
        <a className="tile" href="#compare"><b>Compare areas</b><span>Price per sq ft, rent and yield side by side.</span></a>
        <Link className="tile" to="/trends"><b>Price trends</b><span>Track how each area moved over time.</span></Link>
        <Link className="tile" to="/yield"><b>Rental yield</b><span>Find out what a property earns in rent.</span></Link>
        <Link className="tile" to="/returns"><b>Investment return</b><span>Estimate profit, EMI and yearly return.</span></Link>
      </div>

      <h1 id="compare">Area-wise price comparison</h1>
      <p className="sub">Compare what a square foot costs, what it earns in rent, and how prices moved in the last year.</p>
      {error && <p className="err">{error}</p>}
      {hasSamples && (
        <p className="note">Showing sample demo data, not real market figures. Add your own areas below.{' '}
          <button className="link plain" onClick={clearSamples}>Remove sample areas</button></p>
      )}

      {loading ? <p className="muted">Loading areas…</p> : !areas.length ? (
        <div className="card empty"><b>No areas yet.</b><p>Add your first area using the form below.</p></div>
      ) : (
        <>
          <div className="row">
            <label className="inline">City
              <select value={activeCity} onChange={(e) => setCity(e.target.value)}>
                <option>All</option>{cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="inline">Chart
              <select value={metric} onChange={(e) => setMetric(e.target.value)}>
                {Object.entries(METRICS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </label>
          </div>
          <div className="card chart">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={rows.map((a) => ({ name: a.name, value: a[metric] }))} margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" interval={0} angle={-20} textAnchor="end" height={70} fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(v) => (v == null ? 'No data' : fmt(v))} />
                <Bar dataKey="value" name={METRICS[metric][0]} fill="#ff5421" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card scroll">
            <table>
              <thead><tr><th>Area</th><th>City</th><th>Price / sq ft</th><th>Rent / sq ft / mo</th><th>Gross yield</th><th>12-mo change</th><th>Yearly growth</th><th /></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a._id}>
                    <td><b>{a.name}</b></td><td>{a.city}</td><td>{inr(a.pricePerSqft)}</td><td>{inr(a.rentPerSqft)}</td>
                    <td className={a.grossYield === bestYield ? 'best' : ''}>{a.grossYield}%</td>
                    <td className={a.change12m == null ? 'muted' : a.change12m >= 0 ? 'up' : 'down'}>{pctCell(a.change12m)}</td>
                    <td className={a.cagr == null ? 'muted' : ''}>{a.cagr == null ? '-' : a.cagr + '%'}</td>
                    <td><button className="link" onClick={() => remove(a)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">A dash (-) means the area has no price from 12 or more months ago yet. Add one on the Price trends page.</p>
        </>
      )}

      <form className="card grid" onSubmit={add}>
        <h3 className="wide">Add an area</h3>
        <input aria-label="Area name" placeholder="Area name" required value={f.name} onChange={set('name')} />
        <input aria-label="City" placeholder="City" list="cities" required value={f.city} onChange={set('city')} />
        <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
        <input aria-label="Current price per sq ft" type="number" min="1" step="any" placeholder="Current price per sq ft (₹)" required value={f.pricePerSqft} onChange={set('pricePerSqft')} />
        <input aria-label="Monthly rent per sq ft" type="number" min="0" step="any" placeholder="Monthly rent per sq ft (₹)" required value={f.rentPerSqft} onChange={set('rentPerSqft')} />
        <input aria-label="Price 12 months ago" className="wide" type="number" min="1" step="any" placeholder="Price per sq ft 12 months ago (₹), optional. Shows growth right away" value={f.priceYearAgo} onChange={set('priceYearAgo')} />
        {err && <p className="err wide">{err}</p>}
        <button className="btn wide">Add area</button>
      </form>
    </>
  );
}
