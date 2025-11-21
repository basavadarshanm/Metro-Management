const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  // Do NOT hardcode credentials here. Read from environment variables.
  // If DB_PASSWORD is not set the connection will attempt with undefined which is safer
  // than committing a real password into source control.
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'metro_management',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
