const pool = require('../config/pool');

// GET /api/pets -> listado de mascotas con dueño, raza y especie
// GET /api/pets?q=texto -> mismo listado filtrado por mascota, dueño, raza o especie
// GET /api/pets?page=2&limit=10 -> una página del listado (LIMIT/OFFSET en SQL)
//   Con page o limit responde { data, total, page, limit, totalPages }.
//   Sin ellos responde el arreglo completo, como antes.
const MAX_PAGE_SIZE = 50;

// Parte común de las dos consultas (FROM + WHERE): se escribe una sola vez
// para que el conteo y la página usen exactamente el mismo filtro.
const PETS_FROM_WHERE = `
    FROM
        vetcare.pets T1
        INNER JOIN vetcare.clients T2
        ON T1.client_id = T2.id
        INNER JOIN vetcare.breeds T3
        ON T1.breed_id = T3.id
        INNER JOIN vetcare.species T4
        ON T3.species_id = T4.id
    WHERE
        T1.name ILIKE $1
        OR (T2.first_name || ' ' || T2.last_name) ILIKE $1
        OR T3.name ILIKE $1
        OR T4.name ILIKE $1
`;

const getAllPets = async (req, res, next) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const wantsPage = req.query.page !== undefined || req.query.limit !== undefined;

  let page = 1;
  let limit = MAX_PAGE_SIZE;
  if (wantsPage) {
    page = req.query.page === undefined ? 1 : parsePositiveInt(req.query.page);
    limit = req.query.limit === undefined ? 10 : parsePositiveInt(req.query.limit);
    if (!page) {
      return res.status(400).json({ error: 'El número de página (page) debe ser un entero positivo' });
    }
    if (!limit || limit > MAX_PAGE_SIZE) {
      return res.status(400).json({ error: `El tamaño de página (limit) debe ser un entero entre 1 y ${MAX_PAGE_SIZE}` });
    }
  }

  const selectSql = `
    SELECT
        T1.id,
        T1.name AS mascota,
        T2.first_name || ' ' || T2.last_name AS dueno,
        T3.name AS raza,
        T4.name AS especie,
        T1.sex AS sexo,
        T1.is_active AS activa
    ${PETS_FROM_WHERE}
    ORDER BY
        T1.id
  `;

  // Conteo total (con el mismo filtro) para saber cuántas páginas hay
  const countSql = `
    SELECT
        COUNT(T1.id) AS total
    ${PETS_FROM_WHERE}
  `;

  // Página: LIMIT = cuántas filas, OFFSET = cuántas saltar. También van como $2 y $3
  const pageSql = `${selectSql}
    LIMIT $2
    OFFSET $3
  `;

  try {
    // El % va en el valor, no en el SQL. Sin texto queda '%%' y devuelve todo
    const search = `%${q}%`;

    if (!wantsPage) {
      const result = await pool.query(selectSql, [search]);
      return res.json(result.rows);
    }

    const offset = (page - 1) * limit;
    const [countResult, pageResult] = await Promise.all([
      pool.query(countSql, [search]),
      pool.query(pageSql, [search, limit, offset]),
    ]);
    const total = Number(countResult.rows[0].total);

    return res.json({
      data: pageResult.rows,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    error.publicMessage = 'No se pudo consultar las mascotas';
    return next(error);
  }
};

// GET /api/pets/:id -> una mascota con dueño, raza y especie (datos para editar)
const getPetById = async (req, res, next) => {
  const petId = parsePositiveInt(req.params.id);
  if (!petId) {
    return res.status(400).json({ error: 'El id de la mascota debe ser un entero positivo' });
  }

  const sql = `
    SELECT
        T1.id,
        T1.client_id,
        T1.breed_id,
        T1.name,
        T1.sex,
        TO_CHAR(T1.birth_date, 'YYYY-MM-DD') AS birth_date,
        T1.weight_kg,
        T1.color,
        T1.is_active,
        T1.created_at,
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
    WHERE
        T1.id = $1
  `;

  try {
    const result = await pool.query(sql, [petId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Mascota no encontrada' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    error.publicMessage = 'No se pudo consultar la mascota';
    return next(error);
  }
};

const VALID_SEX_VALUES =new Set(['Macho', 'Hembra']);

function parsePositiveInt(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function parseOptionalPastOrTodayDate(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return { valid: true, value: null };
  }
  if (typeof value !== 'string') {
    return { valid: false, error: 'La fecha de nacimiento debe tener formato YYYY-MM-DD' };
  }

  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { valid: false, error: 'La fecha de nacimiento debe tener formato YYYY-MM-DD' };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isRealDate) {
    return { valid: false, error: 'La fecha de nacimiento no es una fecha válida' };
  }

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (trimmed > today) {
    return { valid: false, error: 'La fecha de nacimiento no puede ser futura' };
  }

  return { valid: true, value: trimmed };
}

function validatePetPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'El cuerpo de la petición debe ser un objeto JSON' };
  }

  const clientId = parsePositiveInt(body.client_id);
  if (!clientId) {
    return { error: 'El dueño (client_id) es obligatorio y debe ser un entero positivo' };
  }

  const breedId = parsePositiveInt(body.breed_id);
  if (!breedId) {
    return { error: 'La raza (breed_id) es obligatoria y debe ser un entero positivo' };
  }

  if (typeof body.name !== 'string' || !body.name.trim()) {
    return { error: 'El nombre de la mascota es obligatorio' };
  }
  const name = body.name.trim();
  if (name.length > 60) {
    return { error: 'El nombre de la mascota no puede superar los 60 caracteres' };
  }

  if (typeof body.sex !== 'string' || !VALID_SEX_VALUES.has(body.sex.trim())) {
    return { error: "El sexo es obligatorio y debe ser 'Macho' o 'Hembra'" };
  }
  const sex = body.sex.trim();

  const birthDateResult = parseOptionalPastOrTodayDate(body.birth_date);
  if (!birthDateResult.valid) {
    return { error: birthDateResult.error };
  }

  let weightKg = null;
  if (body.weight_kg !== undefined && body.weight_kg !== null && String(body.weight_kg).trim() !== '') {
    if (typeof body.weight_kg !== 'number' && typeof body.weight_kg !== 'string') {
      return { error: 'El peso (weight_kg) debe ser un número mayor que 0' };
    }
    const weightText = String(body.weight_kg).trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(weightText)) {
      return { error: 'El peso (weight_kg) debe tener un formato numérico válido con máximo dos decimales' };
    }
    const parsedWeight = Number(weightText);
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0 || parsedWeight > 999.99) {
      return { error: 'El peso (weight_kg) debe ser mayor que 0 y menor o igual a 999.99' };
    }
    weightKg = parsedWeight;
  }

  let color = null;
  if (body.color !== undefined && body.color !== null) {
    if (typeof body.color !== 'string') {
      return { error: 'El color debe ser una cadena de texto' };
    }
    const trimmedColor = body.color.trim();
    if (trimmedColor.length > 40) {
      return { error: 'El color no puede superar los 40 caracteres' };
    }
    color = trimmedColor || null;
  }

  let isActive = true;
  if (body.is_active !== undefined) {
    if (typeof body.is_active !== 'boolean') {
      return { error: 'El estado is_active debe ser booleano (true o false)' };
    }
    isActive = body.is_active;
  }

  return {
    values: [
      clientId,
      breedId,
      name,
      sex,
      birthDateResult.value,
      weightKg,
      color,
      isActive,
    ],
  };
}

function handlePetWriteError(
  error,
  publicMessage,
  res,
  next,
  foreignKeyMessage = 'El dueño o la raza seleccionados no existen'
) {
  if (error.code === '23503') {
    return res.status(409).json({ error: foreignKeyMessage });
  }

  error.publicMessage = publicMessage;
  return next(error);
}

// POST /api/pets -> registra una nueva mascota y devuelve la fila creada
const createPet = async (req, res, next) => {
  const validation = validatePetPayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const sql = `
    INSERT INTO vetcare.pets (
        client_id,
        breed_id,
        name,
        sex,
        birth_date,
        weight_kg,
        color,
        is_active
    )
    VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8
    )
    RETURNING *;
  `;

  try {
    const result = await pool.query(sql, validation.values);
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return handlePetWriteError(error, 'No se pudo registrar la mascota', res, next);
  }
};

// PUT /api/pets/:id -> actualiza los datos de una mascota y devuelve la fila actualizada
const updatePet = async (req, res, next) => {
  const petId = parsePositiveInt(req.params.id);
  if (!petId) {
    return res.status(400).json({ error: 'El id de la mascota debe ser un entero positivo' });
  }

  const validation = validatePetPayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const sql = `
    UPDATE
        vetcare.pets
    SET
        client_id = $1,
        breed_id = $2,
        name = $3,
        sex = $4,
        birth_date = $5,
        weight_kg = $6,
        color = $7,
        is_active = $8
    WHERE
        id = $9
    RETURNING *;
  `;

  try {
    const result = await pool.query(sql, [...validation.values, petId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Mascota no encontrada' });
    }
    return res.json(result.rows[0]);
  } catch (error) {
    return handlePetWriteError(error, 'No se pudo actualizar la mascota', res, next);
  }
};

// DELETE /api/pets/:id -> elimina una mascota si no tiene citas o vacunas asociadas
const deletePet = async (req, res, next) => {
  const petId = parsePositiveInt(req.params.id);
  if (!petId) {
    return res.status(400).json({ error: 'El id de la mascota debe ser un entero positivo' });
  }

  const sql = `
    DELETE FROM
        vetcare.pets
    WHERE
        id = $1
    RETURNING *;
  `;

  try {
    const result = await pool.query(sql, [petId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Mascota no encontrada' });
    }
    return res.json({
      message: 'Mascota eliminada correctamente',
      pet: result.rows[0],
    });
  } catch (error) {
    return handlePetWriteError(
      error,
      'No se pudo eliminar la mascota',
      res,
      next,
      'No se puede eliminar: la mascota tiene citas o vacunas registradas'
    );
  }
};

module.exports = {
  getAllPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
};
