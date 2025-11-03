const assert = require('assert');
const { generateRevenueData } = require('../generateData');
const { validateBatch } = require('../validator');

function run() {
  // Generate deterministic sample using seed
  const rows = generateRevenueData({ companyId: 'test-co-1', periods: 12, seed: 42 });

  // Validate schema for all rows
  const { allValid, results } = validateBatch(rows);
  if (!allValid) {
    console.error('Schema validation failed for some rows:');
    results.forEach((r, idx) => {
      if (!r.valid) console.error('row', idx, r.errors);
    });
    process.exit(1);
  }

  // Basic assertions
  assert.strictEqual(rows.length, 12, 'expected 12 periods');
  rows.forEach(r => {
    assert.ok(Number.isFinite(r.value), 'value must be finite');
    assert.strictEqual(r.companyId, 'test-co-1');
  });

  console.log('All tests passed');
}

if (require.main === module) run();
module.exports = run;