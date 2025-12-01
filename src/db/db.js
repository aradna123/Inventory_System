// db/db.js
const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',       // Your Postgres username (usually 'postgres')
  host: 'localhost',
  database: 'postgres',   // Use the default 'postgres' db or your specific db name
  password: '123', // <--- CHANGE THIS TO YOUR ACTUAL PASSWORD
  port: 5432,
});

module.exports = pool;