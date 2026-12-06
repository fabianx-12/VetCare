const pool = require('../config/pool');

// GET /api/clients -> dueños para la lista desplegable del formulario
const getAllClients = async (req, res, next) => {
  const sql = `
    SELECT
        T1.id,
        T1.first_name || ' ' || T1.last_name AS nombre,
        T1.document_number AS documento
    FROM
        vetcare.clients AS T1
    ORDER BY
        T1.first_name,
        T1.last_name
    ;
  `;

  try {
    const result = await pool.query(sql);
    res.json(result.rows);
  } catch (error) {
    error.publicMessage = 'No se pudo consultar los clientes';
    next(error);
  }
};

module.exports = { getAllClients };
