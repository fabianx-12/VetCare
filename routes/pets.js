const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

// GET /api/pets -> listado de mascotas con dueño, raza y especie
router.get('/', async (req, res) => {
  const sql = `
    SELECT p.id,
           p.name AS mascota,
           c.first_name || ' ' || c.last_name AS dueno,
           b.name AS raza,
           s.name AS especie
    FROM vetcare.pets p
    JOIN vetcare.clients c ON c.id = p.client_id
    JOIN vetcare.breeds  b ON b.id = p.breed_id
    JOIN vetcare.species s ON s.id = b.species_id
    ORDER BY p.id`;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: 'No se pudo consultar las mascotas' });
  }
});

module.exports = router;
