const pool = require('../config/pool');

// GET /api/breeds -> razas con su especie para la lista desplegable
const getAllBreeds = async (req, res, next) => {
  const sql = `
    SELECT
        T1.id,
        T1.name AS raza,
        T2.name AS especie
    FROM
        vetcare.breeds T1
        INNER JOIN vetcare.species T2
        ON T1.species_id = T2.id
    ORDER BY
        T2.name,
        T1.name;
  `;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo consultar las razas';
    next(error);
  }
};

module.exports = { getAllBreeds };
