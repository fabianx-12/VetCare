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

// GET /api/reports/citas-programadas -> reporte 1 (JOIN de 4 tablas)
// Pregunta: ¿qué citas están programadas, de qué mascota, con qué veterinario
// y a qué teléfono se llama al dueño para confirmarlas?
const getReporteCitasProgramadas = async (req, res, next) => {
  const sql = `
    SELECT
        T2.id                                AS cita,
        T2.scheduled_at                      AS fecha_hora,
        T1.name                              AS mascota,
        T4.first_name || ' ' || T4.last_name AS dueno,
        T4.phone                             AS telefono_dueno,
        T3.first_name || ' ' || T3.last_name AS veterinario,
        T2.reason                            AS motivo
    FROM
        vetcare.pets T1
        INNER JOIN vetcare.appointments T2
        ON T2.pet_id = T1.id
        INNER JOIN vetcare.veterinarians T3
        ON T2.veterinarian_id = T3.id
        INNER JOIN vetcare.clients T4
        ON T1.client_id = T4.id
    WHERE
        T2.status = 'Programada'
    ORDER BY
        T2.scheduled_at, T2.id
  `;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo generar el reporte';
    next(error);
  }
};

// GET /api/reports/sin-vacunas -> reporte 2 (LEFT JOIN)
// Pregunta: ¿qué mascotas activas no tienen ninguna vacuna registrada
// y quién es su dueño para contactarlo?
const getReporteSinVacunas = async (req, res, next) => {
  const sql = `
    SELECT
        T1.id                                AS id_mascota,
        T1.name                              AS mascota,
        T2.first_name || ' ' || T2.last_name AS dueno,
        T2.phone                             AS telefono_dueno
    FROM
        vetcare.pets T1
        INNER JOIN vetcare.clients T2
        ON T1.client_id = T2.id
        LEFT JOIN vetcare.vaccinations T3
        ON T3.pet_id = T1.id
    WHERE
        T1.is_active = TRUE
        AND T3.id IS NULL
    ORDER BY
        T1.name, T1.id
  `;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo generar el reporte';
    next(error);
  }
};

// GET /api/reports/razas-frecuentes -> reporte 4 (GROUP BY + HAVING)
// Pregunta: ¿qué razas tienen más de 4 mascotas activas y cuál es su peso promedio?
// (La consulta es la de Gian en sql/reportes.sql, sin el ; final.)
const getReporteRazasFrecuentes = async (req, res, next) => {
  const sql = `
    SELECT
        T2.name                     AS raza,
        T3.name                     AS especie,
        COUNT(T1.id)                AS total_mascotas,
        ROUND(AVG(T1.weight_kg), 2) AS peso_promedio_kg
    FROM
        vetcare.pets T1
        INNER JOIN vetcare.breeds T2
        ON T1.breed_id = T2.id
        INNER JOIN vetcare.species T3
        ON T2.species_id = T3.id
    WHERE
        T1.is_active = TRUE
    GROUP BY
        T2.id, T2.name, T3.name
    HAVING
        COUNT(T1.id) > 4
    ORDER BY
        total_mascotas DESC, T2.name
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
  getReporteCitasProgramadas,
  getReporteSinVacunas,
  getReporteRazasFrecuentes,
};