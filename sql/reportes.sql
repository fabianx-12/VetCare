-- =====================================================================
--  VetCare - Equipo 1 (tabla pets)
--  sql/reportes.sql: consultas de la página de reportes
--
--  Reglas del enunciado: SIN subconsultas, tablas con el esquema
--  (vetcare.*) y una pregunta de negocio encima de cada consulta.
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
--    (pets.breed_id -> breeds.species_id -> species), por eso hay 2 JOIN.
--  * WHERE deja solo las mascotas activas (se filtra antes de agrupar).
--  * GROUP BY s.name junta las filas de cada especie en un grupo, y las
--    funciones de agregado calculan un valor por grupo:
--    COUNT cuenta mascotas, AVG promedia, MIN y MAX dan los extremos.
--  * ROUND(..., 2) deja el promedio con 2 decimales.
--  * No recibe datos del usuario, así que no necesita parámetros ($1).
-- ---------------------------------------------------------------------
SELECT s.name                     AS especie,
       COUNT(p.id)                AS total_mascotas,
       ROUND(AVG(p.weight_kg), 2) AS peso_promedio_kg,
       MIN(p.weight_kg)           AS peso_minimo_kg,
       MAX(p.weight_kg)           AS peso_maximo_kg
FROM vetcare.pets p
JOIN vetcare.breeds  b ON b.id = p.breed_id
JOIN vetcare.species s ON s.id = b.species_id
WHERE p.is_active = TRUE
GROUP BY s.name
ORDER BY total_mascotas DESC, s.name;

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
