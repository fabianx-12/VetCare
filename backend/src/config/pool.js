const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({
  path: path.resolve(__dirname, '../../.env'),
  quiet: true,
});

// La cadena de conexión (usuario vetcare_app) sale del archivo backend/.env
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
