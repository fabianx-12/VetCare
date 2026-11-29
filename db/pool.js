require('dotenv').config({ quiet: true });
const { Pool } = require('pg');

// La cadena de conexión (usuario vetcare_app) sale del archivo .env
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
