// Simple example: generate monthly revenue with trend and seasonality
function generateRevenueData(months = 24) {
  return Array.from({length: months}, (_, i) => ({
    month: i,
    revenue: 100000 * (1 - 0.02 * i) + 20000 * Math.sin(i * Math.PI / 6) + Math.random() * 5000,
    target: 100000 * (1 - 0.01 * i)
  }));
}

// Replaced with a richer, schema-aligned generator
function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalRandom(rng) {
  // Box-Muller transform (produces mean 0, sd 1)
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function addMonths(date, months) {
  const d = new Date(date);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months);
  // handle month overflow (e.g., Jan 31 + 1 month -> Feb 28/29)
  if (d.getUTCDate() !== day) {
    d.setUTCDate(0);
  }
  return d;
}

/**
 * Generate revenue timeseries for a single company.
 * Returns array of objects matching the CompanyMetric model.
 *
 * Options:
 *  - companyId (string)
 *  - startDate (string | Date) ISO date for first point (UTC)
 *  - periods (number) number of periods to generate
 *  - freq ('month') currently monthly increments only
 *  - metricName (string)
 *  - baseMetric (number)
 *  - declineRate (number) multiplicative per-period decline (e.g. 0.02)
 *  - seasonality (number) amplitude relative to baseMetric (e.g. 0.15)
 *  - volatility (number) noise STD relative to baseMetric (e.g. 0.05)
 *  - seed (integer|null) deterministic RNG seed if provided
 *  - schemaVersion (string)
 *  - source (string)
 */
function generateRevenueData({
  companyId = 'company-1',
  startDate = (new Date()).toISOString().slice(0,10),
  periods = 24,
  freq = 'month',
  metricName = 'revenue',
  baseMetric = 100000,
  declineRate = 0.02,
  seasonality = 0.2,
  volatility = 0.05,
  seed = null,
  schemaVersion = '1.0.0',
  source = 'simulator:v1'
} = {}) {
  const rng = (Number.isInteger(seed)) ? mulberry32(seed) : Math.random;
  const start = new Date(startDate);
  const generatedAt = new Date().toISOString();

  const rows = [];
  for (let i = 0; i < periods; i++) {
    // timestamp advance (monthly)
    const ts = (freq === 'month') ? addMonths(start, i) : new Date(start.getTime() + i * 24 * 3600 * 1000);
    const timestamp = ts.toISOString();

    // deterministic trend (multiplicative)
    const trendMultiplier = Math.pow(1 - declineRate, i);
    const trendComponent = baseMetric * (trendMultiplier - 1) * -1; // positive value representing decline amount
    const trendValue = baseMetric * trendMultiplier;

    // seasonality (12-period yearly season)
    const seasonalComponent = baseMetric * seasonality * Math.sin(2 * Math.PI * (i % 12) / 12);

    // noise
    const noiseComponent = baseMetric * volatility * normalRandom(rng);

    // final value
    const value = trendValue + seasonalComponent + noiseComponent;

    // target (example: milder decline)
    const target = baseMetric * Math.pow(1 - declineRate / 2, i);

    rows.push({
      companyId: String(companyId),
      timestamp,
      metricName,
      value: Number(value),
      target: Number(target),
      baseMetric: Number(baseMetric),
      trendComponent: Number(trendComponent),
      seasonalComponent: Number(seasonalComponent),
      noiseComponent: Number(noiseComponent),
      unit: null,
      currency: null,
      tags: null,
      source,
      seed: Number.isInteger(seed) ? seed : null,
      generatedAt,
      schemaVersion
    });
  }

  return rows;
}

module.exports = { generateRevenueData };