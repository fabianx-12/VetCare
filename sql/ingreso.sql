-- =====================================================================
--  VetCare - Equipo 1
--  sql/ingreso.sql: consulta de la pantalla de ingreso (login)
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
