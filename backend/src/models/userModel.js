//uM
const { query } = require('../config/db');

const PUBLIC_USER_COLUMNS = 'id, full_name, email, phone, role, created_at, updated_at';

async function findByEmail(email) {
  const result = await query(
    `SELECT id, full_name, email, phone, password_hash, role, created_at, updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [email]
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await query(
    `SELECT ${PUBLIC_USER_COLUMNS}
     FROM users
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function create({ full_name, email, phone, password_hash, role = 'customer' }) {
  const result = await query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ($1, LOWER($2), $3, $4, $5)
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [full_name, email, phone || null, password_hash, role]
  );
  return result.rows[0];
}

module.exports = {
  findByEmail,
  findById,
  create,
};
