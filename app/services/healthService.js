const pool = require("../db/pool");

async function getHealthStatus() {
  await pool.query("SELECT 1 AS ok");

  return {
    status: "ok",
    database: "connected",
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  getHealthStatus
};
