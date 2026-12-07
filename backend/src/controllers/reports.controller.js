const pool = require('../config/pool');

// GET /api/reports/especies -> reporte 3 (función de agregado + GROUP BY)
// Pregunta: ¿cuántas mascotas activas hay de cada especie
// y cuál es su peso promedio, mínimo y máximo?
const getReporteEspecies = async (req, res, next) => {
  const sql = `
    SELECT
        T3.name                     AS especie,
        COUNT(T1.id)                AS total_mascotas,
        ROUND(AVG(T1.weight_kg), 2) AS peso_promedio_kg,
        MIN(T1.weight_kg)           AS peso_minimo_kg,
        MAX(T1.weight_kg)           AS peso_maximo_kg
    FROM
        vetcare.pets T1
        INNER JOIN vetcare.breeds T2
        ON T1.breed_id = T2.id
        INNER JOIN vetcare.species T3
        ON T2.species_id = T3.id
    WHERE
        T1.is_active = TRUE
    GROUP BY
        T3.id, T3.name
    ORDER BY
        total_mascotas DESC, T3.name
  `;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo generar el reporte';
    next(error);
  }
};

module.exports = {
  getReporteEspecies,
};