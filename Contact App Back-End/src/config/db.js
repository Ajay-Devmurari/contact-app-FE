const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  port: 5400,
  database: "contact_db",
  user: "contact_user",
  password: "contact_pass",
});

pool
  .connect()
  .then(() => console.log(`Connected ${pool.options.port}`))
  .catch((error) => console.error("Failed to connect", error.error));

module.exports = pool;
