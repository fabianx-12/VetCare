const pool = require('../config/pool');

// GET /api/veterinarians/:id/citas -> "Mis citas" del asistente Patitas
// Pregunta: ¿qué citas programadas tiene el veterinario que inició sesión,
// de qué mascota y a qué teléfono se llama al dueño?
// El filtro por veterinario se hace en SQL (WHERE T1.veterinarian_id = $1).
const getCitasDeVeterinario = async (req, res, next) => {
  const raw = String(req.params.id ?? '').trim();
  if (!/^\d+$/.test(raw) || Number(raw) <= 0) {
    return res.status(400).json({ error: 'El id del veterinario debe ser un entero positivo' });
  }
  const vetId = Number(raw);

  const sql = `
    SELECT
        T1.id AS cita,
        T1.scheduled_at AS fecha_hora,
        T2.name AS mascota,
        T3.first_name || ' ' || T3.last_name AS dueno,
        T3.phone AS telefono_dueno,
        T1.reason AS motivo
    FROM
        vetcare.appointments T1
        INNER JOIN vetcare.pets T2
        ON T1.pet_id = T2.id
        INNER JOIN vetcare.clients T3
        ON T2.client_id = T3.id
    WHERE
        T1.veterinarian_id = $1
        AND T1.status = 'Programada'
    ORDER BY
        T1.scheduled_at
  `;

  try {
    const result = await pool.query(sql, [vetId]);
    // Sin citas responde [] (200): no es un error, simplemente no tiene
    return res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo consultar las citas del veterinario';
    return next(error);
  }
};

module.exports = { getCitasDeVeterinario };
