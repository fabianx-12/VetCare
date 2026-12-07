-- =====================================================================
--  VetCare - Equipo 1 (tabla pets)
--  sql/reportes.sql: consultas de la página de reportes
--
--  Reglas del enunciado: SIN subconsultas, tablas con el esquema
--  (vetcare.*) y una pregunta de negocio encima de cada consulta.
--  Formato del equipo (como en clase): alias T1, T2, T3... en el orden
--  en que aparecen las tablas, INNER JOIN con su ON en la línea de abajo
--  y cada cláusula (SELECT, FROM, WHERE, GROUP BY...) en su propia línea.
--  Cada integrante agrega aquí la sección de su reporte.
--    Reporte 1: JOIN de 3 o más tablas      (José)
--    Reporte 2: LEFT JOIN                   (José)
--    Reporte 3: función de agregado + GROUP BY (Santiago)
--    Reporte 4: GROUP BY + HAVING           (Gian)
-- =====================================================================


-- ---------------------------------------------------------------------
--  REPORTE 1 (JOIN de 3+ tablas) - José
--
--  Pregunta de negocio:
--  ¿Qué citas están programadas, de qué mascota, con qué veterinario y
--  a qué teléfono se llama al dueño para confirmarlas?
--  (Sirve a recepción para organizar la agenda y confirmar asistencia.)
--
--  Cómo funciona:
--  * Une 4 tablas con INNER JOIN. Alias: T1 = pets, T2 = appointments,
--    T3 = veterinarians, T4 = clients.
--  * appointments guarda pet_id y veterinarian_id (T2.pet_id = T1.id,
--    T2.veterinarian_id = T3.id); el dueño sale de pets (T1.client_id = T4.id).
--  * WHERE deja solo las citas con estado 'Programada'.
--  * ORDER BY muestra primero las citas más próximas.
--  * No recibe datos del usuario, así que no necesita parámetros ($1).
-- ---------------------------------------------------------------------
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
    T2.scheduled_at, T2.id;

-- Resultado: pendiente de probar contra la base (ver nota al final del PR).



-- ---------------------------------------------------------------------
--  REPORTE 2 (LEFT JOIN) - José
--
--  Pregunta de negocio:
--  ¿Qué mascotas activas no tienen ninguna vacuna registrada y quién es
--  su dueño para contactarlo?
--  (Sirve para campañas de vacunación: son las mascotas sin protección.)
--
--  Cómo funciona:
--  * Alias: T1 = pets, T2 = clients, T3 = vaccinations.
--  * INNER JOIN con clients trae al dueño (toda mascota tiene uno).
--  * LEFT JOIN con vaccinations conserva TODAS las mascotas, tengan o no
--    vacunas. Si una mascota no tiene vacunas, las columnas de T3 salen
--    NULL (con un INNER JOIN esas mascotas desaparecerían).
--  * WHERE T3.id IS NULL deja justo las mascotas sin vacunas; además
--    T1.is_active = TRUE descarta las inactivas.
--  * No recibe datos del usuario, así que no necesita parámetros ($1).
-- ---------------------------------------------------------------------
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
    T1.name, T1.id;

-- Resultado: pendiente de probar contra la base (ver nota al final del PR).


-- ---------------------------------------------------------------------
--  REPORTE 3 (función de agregado + GROUP BY) - Santiago
--
--  Pregunta de negocio:
--  ¿Cuántas mascotas activas atiende la clínica de cada especie y cuál
--  es su peso promedio, mínimo y máximo?
--  (Sirve para planear inventario de alimento, dosis y equipos por especie.)
--
--  Cómo funciona:
--  * pets no guarda la especie: la especie sale de la raza
--    (T1.breed_id -> T2.species_id -> T3), por eso hay 2 INNER JOIN.
--    Alias: T1 = pets, T2 = breeds, T3 = species.
--  * WHERE deja solo las mascotas activas (se filtra antes de agrupar).
--  * GROUP BY junta las filas de cada especie en un grupo (por id y
--    nombre, igual que en clase), y las funciones de agregado calculan
--    un valor por grupo: COUNT cuenta mascotas, AVG promedia, MIN y MAX
--    dan los extremos.
--  * ROUND(..., 2) deja el promedio con 2 decimales.
--  * No recibe datos del usuario, así que no necesita parámetros ($1).
-- ---------------------------------------------------------------------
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
    total_mascotas DESC, T3.name;

-- Resultado con los datos del docente (80 mascotas activas de 85):
--  especie | total_mascotas | peso_promedio_kg | peso_minimo_kg | peso_maximo_kg
--  Perro   |             51 |            19.07 |           2.02 |          37.31
--  Gato    |             18 |             4.75 |           2.57 |           7.33
--  Conejo  |              6 |             2.15 |           1.12 |           3.01
--  Ave     |              3 |             0.34 |           0.23 |           0.52
--  Hámster |              2 |             0.14 |           0.09 |           0.19


-- ---------------------------------------------------------------------
--  REPORTE 4 (GROUP BY + HAVING) - Gian
--
--  Pregunta de negocio:
--  ¿Qué razas tienen más de 4 mascotas activas y cuál es su peso promedio?
--  (Sirve para saber cuáles son las razas más frecuentes de la clínica y
--  preparar alimento, dosis y consultas para ellas.)
--
--  Cómo funciona:
--  * pets no guarda la raza con su nombre ni la especie: se toman de
--    breeds y species. Alias: T1 = pets, T2 = breeds, T3 = species.
--  * WHERE deja solo las mascotas activas (se filtra ANTES de agrupar).
--  * GROUP BY junta las mascotas de cada raza en un grupo. Se agrupa por el
--    id de la raza y las columnas que se muestran (nombre de la raza y de la
--    especie). El id es necesario porque hay razas con el mismo nombre en
--    especies distintas (Criollo es de Perro y de Gato).
--  * COUNT cuenta las mascotas de cada grupo y AVG calcula su peso promedio.
--  * HAVING filtra los GRUPOS ya formados: deja solo las razas con más de 4
--    mascotas. No se puede usar WHERE para esto porque COUNT no existe
--    todavía cuando WHERE filtra las filas.
--  * No recibe datos del usuario, así que no necesita parámetros ($1).
-- ---------------------------------------------------------------------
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
    total_mascotas DESC, T2.name;

-- Resultado con los datos del docente (scripts 01 y 02, 80 mascotas activas):
--  raza               | especie | total_mascotas | peso_promedio_kg
--  Schnauzer          | Perro   |              7 |            24.43
--  Shih Tzu           | Perro   |              6 |            12.34
--  Angora             | Gato    |              5 |             4.77
--  Labrador Retriever | Perro   |              5 |            24.34
--  Pastor Alemán      | Perro   |              5 |            13.78
