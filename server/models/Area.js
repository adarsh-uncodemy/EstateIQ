const { Schema, model } = require('mongoose');
module.exports = model('Area', new Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  rentPerSqft: { type: Number, required: true },           // monthly rent per sq ft (Rs)
  history: [{ month: String, price: Number }],             // 'YYYY-MM' and price per sq ft (Rs)
  source: { type: String, default: 'user' },               // 'sample' for seeded demo data
}, { timestamps: true }));
