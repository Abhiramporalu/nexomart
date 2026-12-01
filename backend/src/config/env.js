const dotenv = require('dotenv');

dotenv.config();

const parseOrigins = () => {
  const raw = process.env.CORS_ORIGINS || process.env.FRONTEND_URL || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5001,
  databaseUrl: process.env.DATABASE_URL || '',
  dbSslDisable: process.env.DB_SSL_DISABLE === 'true',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'test' ? 'test-jwt-secret-key-minimum-32-chars' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: parseOrigins(),
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@smartmart.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@SmartMart2026!',
};

function validateEnv() {
  const missing = [];
  if (!env.databaseUrl) missing.push('DATABASE_URL');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. Check backend/.env.`
    );
  }
}

module.exports = { env, validateEnv };
