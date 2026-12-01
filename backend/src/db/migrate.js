const fs = require('fs');
const path = require('path');
const { getPool, closePool } = require('../config/db');
const { validateEnv } = require('../config/env');

async function migrate() {
  validateEnv();
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const pool = getPool();
  await pool.query(sql);
  console.log('Database migration completed successfully.');
}

if (require.main === module) {
  migrate()
    .catch((err) => {
      console.error('Database migration failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closePool();
    });
}

module.exports = { migrate };
