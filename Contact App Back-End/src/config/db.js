const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "contact_db",
  user: "admin",
  password: "admin123",
});

pool
  .connect()
  .then(() => console.log(`Connected ${pool.options.port}`))
  .catch((error) => console.error("Failed to connect", error.error));

module.exports = pool;
