const pool = require("../db/pool");
const { FIXED_EXTENSIONS } = require("../utils/constants");

const fixedExtensionOrderClause = FIXED_EXTENSIONS.map(
  (extension, index) => `WHEN '${extension}' THEN ${index}`
).join(" ");

async function findAll(executor = pool) {
  const [rows] = await executor.query(
    `
      SELECT
        extension,
        blocked,
        updated_at AS updatedAt
      FROM fixed_extensions
      ORDER BY CASE extension
        ${fixedExtensionOrderClause}
        ELSE ${FIXED_EXTENSIONS.length}
      END
    `
  );

  return rows;
}

async function findByExtension(extension, executor = pool) {
  const [rows] = await executor.query(
    `
      SELECT
        extension,
        blocked,
        updated_at AS updatedAt
      FROM fixed_extensions
      WHERE extension = ?
      LIMIT 1
    `,
    [extension]
  );

  return rows[0] || null;
}

async function updateBlocked(extension, blocked, executor = pool) {
  const [result] = await executor.query(
    `
      UPDATE fixed_extensions
      SET blocked = ?
      WHERE extension = ?
    `,
    [blocked, extension]
  );

  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findByExtension,
  updateBlocked
};
