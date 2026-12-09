const pool = require('../config/pool');

// POST /api/auth/login -> ingreso de un veterinario
// La base del docente no tiene tabla de usuarios ni contraseñas, así que se
// usan datos que sí existen en vetcare.veterinarians:
//   usuario    = email
//   contraseña = professional_card (tarjeta profesional, ej. MV-14309)
// Solo pueden entrar veterinarios activos. No es seguridad real: es la
// identificación de quién usa la app con datos de la base.
const login = async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const card = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

  if (!email || !card) {
    return res.status(400).json({ error: 'El correo y la contraseña son obligatorios' });
  }
  if (email.length > 120 || card.length > 20) {
    return res.status(400).json({ error: 'Correo o contraseña demasiado largos' });
  }

  const sql = `
    SELECT
        T1.id,
        T1.first_name || ' ' || T1.last_name AS nombre,
        T1.email,
        T2.name AS especialidad
    FROM
        vetcare.veterinarians T1
        INNER JOIN vetcare.specialties T2
        ON T1.specialty_id = T2.id
    WHERE
        LOWER(T1.email) = LOWER($1)
        AND UPPER(T1.professional_card) = UPPER($2)
        AND T1.is_active = TRUE
  `;

  try {
    const result = await pool.query(sql, [email, card]);
    if (result.rowCount === 0) {
      // Mismo mensaje si falla el correo o la contraseña (no revela cuál está mal)
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    error.publicMessage = 'No se pudo iniciar sesión';
    return next(error);
  }
};

module.exports = { login };
