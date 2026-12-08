import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api, inr, useAreas } from '../api';

const pct = (v) => (v == null ? '-' : v + '%');
const CONFIG = {
  yield: {
    title: 'Rental yield calculator', sub: 'How much a property earns in rent compared with what it costs.',
    fields: [['price', 'Property price (₹)', ''], ['monthlyRent', 'Monthly rent (₹)', ''], ['expensePct', 'Yearly running costs (% of rent)', 15]],
    results: [['annualRent', 'Annual rent', inr], ['expenses', 'Running costs', inr], ['netIncome', 'Net yearly income', inr],
      ['grossYield', 'Gross yield', pct], ['netYield', 'Net yield', pct], ['paybackYears', 'Payback period', (v) => (v ? v + ' years' : 'Never')]],
  },
  roi: {
    title: 'Investment return analysis', sub: 'Estimate profit if you buy with a loan, rent it out and sell later.',
    fields: [['price', 'Property price (₹)', ''], ['monthlyRent', 'Monthly rent (₹)', ''], ['downPaymentPct', 'Down payment (%)', 20],
      ['loanRatePct', 'Loan interest rate (% per year)', 9], ['loanYears', 'Loan term (years)', 20], ['expensePct', 'Running costs (% of rent)', 20],
      ['appreciationPct', 'Price growth (% per year)', 6], ['rentGrowthPct', 'Rent growth (% per year)', 5], ['holdYears', 'Holding period (years)', 10],
      ['buyingCostPct', 'Buying cost: stamp duty etc. (%)', 7], ['sellingCostPct', 'Selling cost (%)', 2]],
    results: [['cashInvested', 'Cash invested', inr], ['loanAmount', 'Loan amount', inr], ['monthlyEmi', 'Monthly EMI', inr],
      ['firstYearCashflow', 'Year-1 cash flow', inr], ['futureValue', 'Property value at sale', inr], ['saleProceeds', 'Cash from sale after loan', inr],
      ['totalCashflow', 'Total rent minus EMI', inr], ['totalProfit', 'Total profit', inr], ['roiPct', 'Total return', pct], ['annualizedPct', 'Return per year', pct], ['cashOnCashPct', 'Year-1 cash-on-cash', pct]],
  },
};

export default function Calculator({ mode }) {
  const c = CONFIG[mode];
  const { areas } = useAreas();
  const init = () => Object.fromEntries(c.fields.map(([k, , d]) => [k, d]));
  const [v, setV] = useState(init);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [pick, setPick] = useState({ id: '', sqft: 1000 });

  function fill() {
    const a = areas.find((x) => x._id === (pick.id || areas[0]?._id));
    if (a) setV({ ...v, price: Math.round(a.pricePerSqft * pick.sqft), monthlyRent: Math.round(a.rentPerSqft * pick.sqft) });
  }
  async function run(e) {
    e.preventDefault(); setErr('');
    try { setRes(await api('/calc/' + mode, { method: 'POST', body: v })); } catch (x) { setErr(x.message); setRes(null); }
  }

  return (
    <>
      <h1>{c.title}</h1>
      <p className="sub">{c.sub}</p>
      <div className="card row">
        <b>Quick fill from an area</b>
        <select value={pick.id} onChange={(e) => setPick({ ...pick, id: e.target.value })}>{areas.map((a) => <option key={a._id} value={a._id}>{a.name}, {a.city}</option>)}</select>
        <input type="number" min="1" className="small" value={pick.sqft} onChange={(e) => setPick({ ...pick, sqft: e.target.value })} /> sq ft
        <button type="button" className="btn ghost" onClick={fill}>Fill price and rent</button>
      </div>
      <form className="card grid" onSubmit={run}>
        {c.fields.map(([k, label]) => (
          <label key={k} className="field">{label}
            <input type="number" step="any" min="0" required value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </label>
        ))}
        {err && <p className="err wide">{err}</p>}
        <button className="btn wide">Calculate</button>
      </form>
      {res && (
        <>
          <div className="stats">
            {c.results.map(([k, label, f]) => (
              <div className="stat" key={k}><span>{label}</span><b className={String(res[k]).startsWith('-') ? 'down' : ''}>{f(res[k])}</b></div>
            ))}
          </div>
          {res.projection && (
            <div className="card chart">
              <h3>Value, loan and equity over time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={res.projection} margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="year" fontSize={12} label={{ value: 'Year', position: 'insideBottom', offset: -2, fontSize: 12 }} />
                  <YAxis fontSize={12} tickFormatter={(n) => (n / 100000).toFixed(0) + 'L'} />
                  <Tooltip formatter={(n) => inr(n)} labelFormatter={(y) => 'Year ' + y} /><Legend />
                  <Line dataKey="propertyValue" name="Property value" stroke="#ff5421" strokeWidth={2.5} dot={false} />
                  <Line dataKey="loanBalance" name="Loan balance" stroke="#7c3aed" strokeWidth={2.5} dot={false} />
                  <Line dataKey="equity" name="Your equity" stroke="#0284c7" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <p className="note">Estimates only. They assume steady growth and ignore tax, vacancy gaps and loan changes. Not financial advice.</p>
        </>
      )}
    </>
  );
}
