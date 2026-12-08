// Turns an Area document into the numbers shown in the app.
// Growth is measured with the real month gap, so it stays correct even if months are missing.
const mi = (m) => { const [y, mo] = m.split('-').map(Number); return y * 12 + mo; };
const r1 = (x) => Math.round(x * 10) / 10;

function summarize(a) {
  const h = [...a.history].sort((x, y) => x.month.localeCompare(y.month));
  const last = h[h.length - 1], first = h[0];
  const base = last ? h.filter((p) => mi(p.month) <= mi(last.month) - 12).pop() : null;   // newest point at least 12 months old
  const span = last ? mi(last.month) - mi(first.month) : 0;
  const price = last ? last.price : 0;
  return {
    _id: a._id, name: a.name, city: a.city, rentPerSqft: a.rentPerSqft, source: a.source, history: h,
    pricePerSqft: price,
    change12m: base ? r1(((price - base.price) / base.price) * 100) : null,           // null = not enough history
    cagr: span >= 12 ? r1((Math.pow(price / first.price, 12 / span) - 1) * 100) : null,
    grossYield: price ? +(((a.rentPerSqft * 12) / price) * 100).toFixed(2) : 0,
  };
}
module.exports = summarize;
