-- =====================================================================
--  VetCare - Equipo 1 (tabla pets)
--  sql/crud.sql: consultas parametrizadas del CRUD de mascotas
--
--  Todas las tablas llevan el esquema vetcare y los datos recibidos
--  desde la API se envían como parámetros ($1, $2, ...).
-- =====================================================================


-- ---------------------------------------------------------------------
--  READ: listar mascotas y buscar por mascota, dueño, raza o especie
--
--  $1 recibe el texto de búsqueda rodeado por %, por ejemplo '%Luna%'.
--  Para listar todas las mascotas se envía '%%'.
--  Une pets con clients, breeds y species para mostrar nombres legibles.
-- ---------------------------------------------------------------------
SELECT
    T1.id,
    T1.name                              AS mascota,
    T2.first_name || ' ' || T2.last_name AS dueno,
    T3.name                              AS raza,
    T4.name                              AS especie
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
ORDER BY
    T1.id;


-- ---------------------------------------------------------------------
--  READ: consultar una mascota por su id para ver o editar sus datos
--
--  $1 recibe el id de la mascota.
-- ---------------------------------------------------------------------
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
    T3.name                              AS raza,
    T4.name                              AS especie
FROM
    vetcare.pets T1
    INNER JOIN vetcare.clients T2
    ON T1.client_id = T2.id
    INNER JOIN vetcare.breeds T3
    ON T1.breed_id = T3.id
    INNER JOIN vetcare.species T4
    ON T3.species_id = T4.id
WHERE
    T1.id = $1;


-- ---------------------------------------------------------------------
--  CREATE: registrar una mascota
--
--  $1-$8: client_id, breed_id, name, sex, birth_date, weight_kg,
--  color e is_active, en ese orden. El id y created_at los genera la BD.
-- ---------------------------------------------------------------------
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


-- ---------------------------------------------------------------------
--  UPDATE: actualizar los datos de una mascota existente
--
--  $1-$8: client_id, breed_id, name, sex, birth_date, weight_kg,
--  color e is_active; $9 recibe el id de la mascota.
-- ---------------------------------------------------------------------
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


-- ---------------------------------------------------------------------
--  DELETE: eliminar una mascota por su id
--
--  $1 recibe el id de la mascota. La BD rechazará el borrado si la
--  mascota tiene citas o vacunas relacionadas (error de llave foránea).
-- ---------------------------------------------------------------------
DELETE FROM
    vetcare.pets
WHERE
    id = $1
RETURNING *;
