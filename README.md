# EstateIQ - Real Estate Market Analyzer (MERN)

| Requirement | Where |
|---|---|
| Area-wise property price comparison | Compare areas page: table + bar chart (price, yield, 12-month change) |
| Rental yield calculator | Rental yield page: gross yield, net yield, payback years |
| Property price trend charts | Price trends page: multi-area line chart, add monthly price points |
| Investment return analysis | Investment return page: EMI, cash flow, profit, ROI, yearly return, equity chart |

## Run (Node 18+ and MongoDB running locally)
Terminal 1:  cd server && npm install && npm run dev      (API on port 5001)
Terminal 2:  cd client && npm install && npm run dev      (open http://localhost:5180)

No .env file is needed. Defaults: PORT 5001, MONGO_URI mongodb://127.0.0.1:27017/estateiq.
First start fills the database with SAMPLE areas (demo numbers, not real market data).
Use "Add area" and "Add a price point" to enter real figures.

## API
GET/POST /api/areas, POST /api/areas/:id/price, DELETE /api/areas/:id
POST /api/calc/yield, POST /api/calc/roi

## Behaviour notes
- Growth numbers use the real month gap. A dash (-) means there is no price 12+ months old yet.
- "Add area" accepts an optional price from 12 months ago, so growth shows straight away.
- Sample areas are created once. "Remove sample areas" clears them and they do not return.
- Duplicate area names in the same city are rejected. City spelling is reused (noida -> Noida).
