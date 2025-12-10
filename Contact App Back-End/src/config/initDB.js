const db = require("./db");

async function intiDB() {
  const query = `CREATE TABLE IF NOT EXISTS contact (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    phone_no VARCHAR(12),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);`;
  try {
    await db.query(query);
    console.log("Table created");
  } catch (error) {
    console.error("Failed to create table", error.error);
  }
}
intiDB();