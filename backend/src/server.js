const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { testConnection, closePool } = require('./config/db');

async function startServer() {
  validateEnv();

  const dbCheck = await testConnection();
  console.log(`Connected to PostgreSQL at ${dbCheck.current_time}`);

  const server = app.listen(env.port, () => {
    console.log(`SmartMart API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start SmartMart server:', err.message);
  process.exit(1);
});
