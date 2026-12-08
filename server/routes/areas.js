const router = require('express').Router();
const mongoose = require('mongoose');
const Area = require('../models/Area');
const summarize = require('../utils/summary');

const pad = (n) => String(n).padStart(2, '0');
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const monthsBack = (m, n) => { const [y, mo] = m.split('-').map(Number); const t = y * 12 + (mo - 1) - n; return `${Math.floor(t / 12)}-${pad((t % 12) + 1)}`; };
const exact = (s) => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
const bad = (res, message, code = 400) => res.status(code).json({ message });

router.get('/', async (req, res, next) => {
  try {
    const q = req.query.city ? { city: req.query.city } : {};
    res.json((await Area.find(q).sort('city name')).map(summarize));
  } catch (e) { next(e); }
});

// body: name, city, pricePerSqft, rentPerSqft, priceYearAgo (optional, gives growth numbers straight away)
router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim(), cityIn = String(req.body.city || '').trim();
    const price = +req.body.pricePerSqft, rent = +req.body.rentPerSqft;
    const oldRaw = req.body.priceYearAgo, old = oldRaw === '' || oldRaw == null ? null : +oldRaw;
    if (!name || !cityIn || !(price > 0) || !(rent >= 0) || (old !== null && !(old > 0)))
      return bad(res, 'Fill name, city, price and rent. The old price, if given, must be above zero.');
    const sameCity = await Area.findOne({ city: exact(cityIn) });
    const city = sameCity ? sameCity.city : cityIn;                        // keeps "noida" and "Noida" together
    if (await Area.findOne({ name: exact(name), city })) return bad(res, `${name} already exists in ${city}`, 409);
    const m = thisMonth(), history = [{ month: m, price }];
    if (old !== null) history.unshift({ month: monthsBack(m, 12), price: old });
    res.status(201).json(summarize(await Area.create({ name, city, rentPerSqft: rent, history })));
  } catch (e) { next(e); }
});

// add or update one monthly price point: { month: '2026-11', price: 7300 }
router.post('/:id/price', async (req, res, next) => {
  try {
    const { month, price } = req.body;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || '') || !(+price > 0)) return bad(res, 'Use a month like 2026-11 and a price above zero');
    if (!mongoose.isValidObjectId(req.params.id)) return bad(res, 'Invalid area');
    const a = await Area.findById(req.params.id);
    if (!a) return bad(res, 'Area not found', 404);
    const p = a.history.find((x) => x.month === month);
    p ? (p.price = +price) : a.history.push({ month, price: +price });
    await a.save();
    res.json(summarize(a));
  } catch (e) { next(e); }
});

router.delete('/samples/all', async (req, res, next) => {
  try { res.json({ removed: (await Area.deleteMany({ source: 'sample' })).deletedCount }); } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return bad(res, 'Invalid area');
    await Area.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});
module.exports = router;
