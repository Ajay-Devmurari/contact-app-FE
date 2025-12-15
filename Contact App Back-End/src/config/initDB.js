const db = require("./db");

async function intiDB() {
  const query = `CREATE TABLE contact (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone_no VARCHAR(15) NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`;
  try {
    await db.query(query);
    console.log("Table created");
  } catch (error) {
    console.error("Failed to create table", error);
  } finally {
    process.exit();
  }
}
intiDB();