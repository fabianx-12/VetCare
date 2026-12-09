-- =====================================================================
--  VetCare - Equipo 1
--  sql/ingreso.sql: consultas del veterinario que ingresa
--    1. Ingreso (login)
--    2. "Mis citas" del asistente Patitas
--
--  La base del docente no tiene tabla de usuarios ni contraseñas, y el
--  usuario vetcare_app no puede crear tablas. Por eso el ingreso usa datos
--  que ya existen en vetcare.veterinarians:
--    usuario    = email
--    contraseña = professional_card (tarjeta profesional, ej. MV-79345)
--  Puede entrar cualquier veterinario ACTIVO (is_active = TRUE).
--  Usada en: backend/src/controllers/auth.controller.js (POST /api/auth/login)
-- =====================================================================

-- ¿Existe un veterinario activo con este correo y esta tarjeta profesional?
-- Si devuelve 1 fila, ingresa (la app muestra su nombre y especialidad).
-- Si devuelve 0 filas, el servidor responde 401 "Correo o contraseña incorrectos".
-- LOWER/UPPER: no importa si se escribe con mayúsculas o minúsculas.
-- $1 = correo escrito, $2 = contraseña escrita (parametrizado: sin inyección SQL).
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
    AND T1.is_active = TRUE;


-- ---------------------------------------------------------------------
-- 2. "Mis citas" (asistente Patitas)
--    Usada en: backend/src/controllers/veterinarians.controller.js
--              (GET /api/veterinarians/:id/citas)
-- ---------------------------------------------------------------------

-- ¿Qué citas programadas tiene el veterinario que inició sesión,
-- de qué mascota, por qué motivo y a qué teléfono se llama al dueño?
-- $1 = id del veterinario que ingresó (lo devuelve la consulta 1).
-- El filtro se hace en SQL (no en el navegador) y se ordena por fecha.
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
    T1.scheduled_at;
