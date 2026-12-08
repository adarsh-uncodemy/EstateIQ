require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/areas', require('./routes/areas'));
app.use('/api/calc', require('./routes/calc'));
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// Works without a .env file: sensible defaults below
const PORT = process.env.PORT || 5001;
const URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/estateiq';
mongoose.connect(URI)
  .then(async () => { await require('./utils/seed')(); app.listen(PORT, () => console.log('EstateIQ API running on port ' + PORT)); })
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
