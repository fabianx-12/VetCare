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
--  REPORTE 1 (JOIN de 3+ tablas) - pendiente (José)
-- ---------------------------------------------------------------------


-- ---------------------------------------------------------------------
--  REPORTE 2 (LEFT JOIN) - pendiente (José)
-- ---------------------------------------------------------------------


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
--  REPORTE 4 (GROUP BY + HAVING) - pendiente (Gian)
-- ---------------------------------------------------------------------
