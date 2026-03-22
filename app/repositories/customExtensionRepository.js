const pool = require("../db/pool");

async function findAll(executor = pool) {
  const [rows] = await executor.query(
    `
      SELECT
        id,
        extension,
        created_at AS createdAt
      FROM custom_extensions
      ORDER BY created_at DESC, id DESC
    `
  );

  return rows;
}

async function countAll(executor = pool) {
  const [rows] = await executor.query(
    `
      SELECT COUNT(*) AS count
      FROM custom_extensions
    `
  );

  return Number(rows[0].count);
}

async function findByExtension(extension, executor = pool) {
  const [rows] = await executor.query(
    `
      SELECT
        id,
        extension,
        created_at AS createdAt
      FROM custom_extensions
      WHERE extension = ?
      LIMIT 1
    `,
    [extension]
  );

  return rows[0] || null;
}

async function findById(id, executor = pool) {
  const [rows] = await executor.query(
    `
      SELECT
        id,
        extension,
        created_at AS createdAt
      FROM custom_extensions
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
}

async function create(extension, executor = pool) {
  const [result] = await executor.query(
    `
      INSERT INTO custom_extensions (extension)
      VALUES (?)
    `,
    [extension]
  );

  return findById(result.insertId, executor);
}

async function deleteById(id, executor = pool) {
  const [result] = await executor.query(
    `
      DELETE FROM custom_extensions
      WHERE id = ?
    `,
    [id]
  );

  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  countAll,
  findByExtension,
  findById,
  create,
  deleteById
};
