//cM
const { query } = require('../config/db');

async function findAll() {
  const result = await query(
    `SELECT c.id, c.name, c.description, c.image_url, c.created_at,
            COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name ASC`
  );
  return result.rows;
}

async function findById(id) {
  const result = await query(
    `SELECT c.id, c.name, c.description, c.image_url, c.created_at,
            COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     WHERE c.id = $1
     GROUP BY c.id`,
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  findAll,
  findById,
};
