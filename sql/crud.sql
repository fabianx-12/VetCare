-- =====================================================================
--  VetCare - Equipo 1 (tabla pets)
--  sql/crud.sql: consultas del CRUD de vetcare.pets y de las listas
--  desplegables del formulario
--
--  Reglas: todo el SQL va a mano, con el esquema (vetcare.*) y
--  PARAMETRIZADO ($1, $2, ...): los valores viajan aparte del texto SQL
--  en pool.query(sql, values), así que nunca se concatena texto del
--  usuario (eso evita la inyección SQL).
--  Formato del equipo: alias T1, T2... en el orden de las tablas,
--  INNER JOIN con su ON en la línea de abajo y cada cláusula en su línea.
--  Cada consulta es la misma que ejecuta su controlador en
--  backend/src/controllers/.
-- =====================================================================


-- ---------------------------------------------------------------------
--  1. LISTAR Y BUSCAR mascotas - GET /api/pets y GET /api/pets?q=texto
--     (pets.controller.js: getAllPets)
--
--  Muestra nombres legibles (no ids): dueño, raza y especie. La raza
--  está en breeds y la especie en species, por eso hay 3 INNER JOIN.
--  Alias: T1 = pets, T2 = clients, T3 = breeds, T4 = species.
--  $1 es el texto de búsqueda con los % ya puestos en el VALOR
--  ('%luna%'); sin texto llega '%%' y devuelve todas las mascotas.
--  ILIKE ignora mayúsculas y busca en mascota, dueño, raza y especie.
-- ---------------------------------------------------------------------
SELECT
    T1.id,
    T1.name AS mascota,
    T2.first_name || ' ' || T2.last_name AS dueno,
    T3.name AS raza,
    T4.name AS especie,
    T1.sex AS sexo,
    T1.is_active AS activa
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
--  1b. LISTADO PAGINADO - GET /api/pets?page=2&limit=10 (también con &q=)
--     (pets.controller.js: getAllPets)
--
--  Son dos consultas con el MISMO FROM y WHERE de la consulta 1:
--  a) El total de filas que cumplen la búsqueda (para saber cuántas
--     páginas hay): COUNT es una función de agregado.
--  b) Solo las filas de la página pedida:
--     LIMIT $2  = cuántas filas traer (tamaño de página: 10, 20 o 50)
--     OFFSET $3 = cuántas filas saltar = (página - 1) * tamaño
--     Ej.: página 3 de 10 filas -> LIMIT 10 OFFSET 20 (filas 21 a 30).
--  El servidor valida page y limit (enteros, limit máximo 50) antes de
--  consultar, y los envía parametrizados como $2 y $3.
-- ---------------------------------------------------------------------

-- a) Total de mascotas que cumplen la búsqueda
SELECT
    COUNT(T1.id) AS total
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
    OR T4.name ILIKE $1;

-- b) Una página del listado
SELECT
    T1.id,
    T1.name AS mascota,
    T2.first_name || ' ' || T2.last_name AS dueno,
    T3.name AS raza,
    T4.name AS especie,
    T1.sex AS sexo,
    T1.is_active AS activa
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
    T1.id
LIMIT $2
OFFSET $3;


-- ---------------------------------------------------------------------
--  2. VER UNA mascota - GET /api/pets/:id
--     (pets.controller.js: getPetById)
--
--  Trae los datos para llenar el formulario de edición: los ids
--  (client_id, breed_id) y los nombres del dueño, la raza y la especie.
--  $1 = id de la mascota. Si no devuelve filas, la API responde 404.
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
    T1.id = $1;


-- ---------------------------------------------------------------------
--  3. CREAR mascota - POST /api/pets
--     (pets.controller.js: createPet)
--
--  $1..$8 son los datos del formulario, ya validados en el servidor.
--  El id y created_at los genera la base. RETURNING * devuelve la fila
--  creada (la API responde 201 con ella).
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
--  4. EDITAR mascota - PUT /api/pets/:id
--     (pets.controller.js: updatePet)
--
--  $1..$8 son los datos nuevos y $9 el id de la mascota. El WHERE es
--  obligatorio: sin él se actualizarían TODAS las mascotas. Si no
--  devuelve filas, la API responde 404.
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
--  5. ELIMINAR mascota - DELETE /api/pets/:id
--     (pets.controller.js: deletePet)
--
--  $1 = id de la mascota. Si la mascota tiene citas o vacunas, la llave
--  foránea (appointments.pet_id, vaccinations.pet_id) lo impide: PostgreSQL
--  lanza el error 23503 y la API responde 409 con "No se puede eliminar:
--  la mascota tiene citas o vacunas registradas".
-- ---------------------------------------------------------------------
DELETE FROM
    vetcare.pets
WHERE
    id = $1
RETURNING *;


-- ---------------------------------------------------------------------
--  6. LISTA DE DUEÑOS para el desplegable - GET /api/clients
--     (clients.controller.js: getAllClients)
--
--  Devuelve el id (lo que se guarda en pets.client_id) y el nombre y
--  documento (lo que ve el usuario). No recibe datos del usuario, así
--  que no necesita parámetros.
-- ---------------------------------------------------------------------
SELECT
    T1.id,
    T1.first_name || ' ' || T1.last_name AS nombre,
    T1.document_number AS documento
FROM
    vetcare.clients T1
ORDER BY
    T1.first_name,
    T1.last_name;


-- ---------------------------------------------------------------------
--  7. LISTA DE RAZAS para el desplegable - GET /api/breeds
--     (breeds.controller.js: getAllBreeds)
--
--  breeds solo guarda species_id, por eso el INNER JOIN con species trae
--  el nombre de la especie. El id es lo que se guarda en pets.breed_id.
--  Alias: T1 = breeds, T2 = species. No necesita parámetros.
-- ---------------------------------------------------------------------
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
