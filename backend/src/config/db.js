const { Pool } = require('pg');
const { env } = require('./env');

const shouldUseSsl = () => {
  if (env.dbSslDisable) return false;
  if (!env.databaseUrl) return false;
  if (env.databaseUrl.includes('localhost') || env.databaseUrl.includes('127.0.0.1')) {
    return env.databaseUrl.includes('sslmode=require');
  }
  return true;
};

let poolInstance = null;

function getPool() {
  if (!poolInstance) {
    if (!env.databaseUrl) {
      throw new Error('DATABASE_URL is not configured. Set it in backend/.env.');
    }

    poolInstance = new Pool({
      connectionString: env.databaseUrl,
      ssl: shouldUseSsl() ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    poolInstance.on('error', (err) => {
      console.error('Unexpected PostgreSQL pool error:', err.message);
    });
  }
  return poolInstance;
}

function setPool(customPool) {
  poolInstance = customPool;
}

async function query(text, params = []) {
  const pool = getPool();
  return pool.query(text, params);
}

async function withTransaction(callback) {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function testConnection() {
  const result = await query('SELECT NOW() AS current_time');
  return result.rows[0];
}

async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}

module.exports = {
  getPool,
  setPool,
  query,
  withTransaction,
  testConnection,
  closePool,
};
