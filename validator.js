const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const schema = require('./schemas/companyMetric.schema.json');

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

function validateRecord(record) {
  const valid = validate(record);
  return { valid, errors: valid ? null : validate.errors };
}

function validateBatch(records) {
  const results = records.map(r => validateRecord(r));
  const allValid = results.every(r => r.valid);
  return { allValid, results };
}

module.exports = { validateRecord, validateBatch };