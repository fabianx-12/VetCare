const pool = require('../config/pool');

// GET /api/pets -> listado de mascotas con dueño, raza y especie
const getAllPets = async (req, res, next) => {
  const sql = `
    SELECT
        T1.id,
        T1.name AS mascota,
        T2.first_name || ' ' || T2.last_name AS dueno,
        T3.name AS raza,
        T4.name AS especie
    FROM
        vetcare.pets T1
        INNER JOIN vetcare.clients T2
        ON T1.client_id = T2.id
        INNER JOIN vetcare.breeds T3
        ON T1.breed_id = T3.id
        INNER JOIN vetcare.species T4
        ON T3.species_id = T4.id
    ORDER BY
        T1.id
  `;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo consultar las mascotas';
    next(error);
  }
};

module.exports = {
  getAllPets,
};
