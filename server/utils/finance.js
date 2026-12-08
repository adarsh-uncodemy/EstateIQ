const num = (v, d = 0) => (v === '' || v === null || v === undefined || !Number.isFinite(+v) ? d : +v);
const r2 = (x) => Math.round(x * 100) / 100;
const bad = (m) => Object.assign(new Error(m), { status: 400 });

// Rental yield = yearly rent / price. Net yield removes running costs (tax, maintenance, vacancy).
function rentalYield(i) {
  const price = num(i.price), rent = num(i.monthlyRent), ep = num(i.expensePct);
  if (price <= 0 || rent < 0) throw bad('Enter a valid price and monthly rent');
  const annualRent = rent * 12, expenses = (annualRent * ep) / 100, noi = annualRent - expenses;
  return { annualRent: r2(annualRent), expenses: r2(expenses), netIncome: r2(noi),
    grossYield: r2((annualRent / price) * 100), netYield: r2((noi / price) * 100),
    paybackYears: noi > 0 ? r2(price / noi) : null };
}

function emi(P, ratePct, years) {
  const n = years * 12; if (P <= 0 || n <= 0) return 0;
  const r = ratePct / 1200;
  return r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}
function balance(P, ratePct, years, paid) {
  const n = years * 12, r = ratePct / 1200;
  if (paid >= n) return 0;
  return r === 0 ? P * (1 - paid / n) : (P * (Math.pow(1 + r, n) - Math.pow(1 + r, paid))) / (Math.pow(1 + r, n) - 1);
}

// Investment return over a holding period: rent + price growth - loan cost - buying/selling costs
function roi(i) {
  const price = num(i.price), dp = num(i.downPaymentPct, 20), rate = num(i.loanRatePct, 9), loanYears = num(i.loanYears, 20),
    rent = num(i.monthlyRent), ep = num(i.expensePct, 20), g = num(i.appreciationPct, 6), rg = num(i.rentGrowthPct, 5),
    hold = Math.round(num(i.holdYears, 10)), buy = num(i.buyingCostPct, 7), sell = num(i.sellingCostPct, 2);
  if (price <= 0 || hold < 1 || hold > 50) throw bad('Enter a valid price and a holding period of 1 to 50 years');
  if (dp < 0 || dp > 100) throw bad('Down payment must be between 0 and 100 percent');
  const down = (price * dp) / 100, loan = price - down, invested = down + (price * buy) / 100;
  if (invested <= 0) throw bad('Cash invested must be above zero');
  const m = emi(loan, rate, loanYears), annualEmi = m * 12;
  let cashflow = 0, noi0 = 0;
  for (let y = 0; y < hold; y++) {
    const noi = rent * 12 * Math.pow(1 + rg / 100, y) * (1 - ep / 100);
    if (y === 0) noi0 = noi;
    cashflow += noi - (y < loanYears ? annualEmi : 0);
  }
  const fv = price * Math.pow(1 + g / 100, hold);
  const bal = balance(loan, rate, loanYears, Math.min(hold, loanYears) * 12);
  const proceeds = fv * (1 - sell / 100) - bal;
  const profit = proceeds + cashflow - invested, back = invested + profit;
  const projection = [];
  for (let y = 0; y <= hold; y++) {
    const v = price * Math.pow(1 + g / 100, y), b = balance(loan, rate, loanYears, Math.min(y, loanYears) * 12);
    projection.push({ year: y, propertyValue: Math.round(v), loanBalance: Math.round(b), equity: Math.round(v - b) });
  }
  return { loanAmount: r2(loan), monthlyEmi: r2(m), cashInvested: r2(invested), firstYearCashflow: r2(noi0 - annualEmi),
    futureValue: r2(fv), saleProceeds: r2(proceeds), totalCashflow: r2(cashflow), totalProfit: r2(profit),
    roiPct: r2((profit / invested) * 100), annualizedPct: back > 0 ? r2((Math.pow(back / invested, 1 / hold) - 1) * 100) : null,
    cashOnCashPct: r2(((noi0 - annualEmi) / invested) * 100), projection };
}
module.exports = { rentalYield, roi, emi };
