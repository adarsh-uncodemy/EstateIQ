const Area = require('../models/Area');
const Meta = require('../models/Meta');
// name, city, price per sq ft now, monthly rent per sq ft, monthly growth %
// SAMPLE DATA for demo only. Replace with real figures using "Add area" in the app.
const SAMPLE = [
  ['Indirapuram', 'Ghaziabad', 7200, 28, 0.9], ['Raj Nagar Extension', 'Ghaziabad', 4800, 19, 1.1],
  ['Vaishali', 'Ghaziabad', 6400, 25, 0.8], ['Sector 62', 'Noida', 8600, 32, 0.7],
  ['Sector 150', 'Noida', 9800, 36, 1.2], ['Noida Extension', 'Noida', 5200, 21, 1.0],
  ['Golf Course Road', 'Gurugram', 17500, 62, 0.6], ['Dwarka', 'Delhi', 11800, 45, 0.5],
];
module.exports = async function seed() {
  // Seed only once, so sample areas never come back after you delete them
  if (await Meta.findOne({ key: 'seeded' })) return;
  if (await Area.countDocuments()) { await Meta.create({ key: 'seeded', value: '1' }); return; }
  const now = new Date();
  const docs = SAMPLE.map(([name, city, price, rent, g], k) => {
    const history = [];
    for (let i = 0; i < 24; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - (23 - i), 1);
      const trend = price / Math.pow(1 + g / 100, 23 - i);
      history.push({ month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        price: Math.round(trend * (1 + 0.004 * Math.sin(i * 1.7 + k))) });
    }
    history[23].price = price;
    return { name, city, rentPerSqft: rent, history, source: 'sample' };
  });
  await Area.insertMany(docs);
  await Meta.create({ key: 'seeded', value: '1' });
  console.log('Seeded sample areas');
};
