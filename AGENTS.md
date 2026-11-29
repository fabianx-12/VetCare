# Reglas del proyecto para asistentes de IA (y para el equipo)

> Si usas una IA (Claude, ChatGPT, Copilot, Cursor, Gemini...), pídele que **lea este archivo antes de escribir código**.
> Estas reglas salen del enunciado del proyecto final de Bases de Datos I. Saltarse alguna puede bajar la nota.

## Contexto

- Proyecto final **VetCare**, Bases de Datos I. **Equipo 1: CRUD de la tabla `vetcare.pets`** y una página con 4 reportes.
- Entregas: **Avance 2 = 8 dic 2026** (CRUD completo + errores + pantallas), **Entrega final = 10 dic 2026** (búsqueda, validaciones, reportes, `sql/`, README, demo).
- Tareas y responsables: issues del repo y tablero del equipo (enlace en el README, sección "Organización del equipo").

## Stack obligatorio (no cambiar)

- **PostgreSQL en Neon** (esquema `vetcare`), **Node.js + Express 5**, librería **`pg`**, **HTML + CSS + JavaScript puro** en el navegador.
- **Prohibido:** ORM (Sequelize, Prisma, Knex, TypeORM...), frameworks de frontend (React, Vue...), TypeScript, librerías de validación externas. No agregues dependencias nuevas sin acordarlo en el equipo.

## SQL: la regla más importante

1. **Todo SQL va parametrizado** con `$1, $2, ...` y el arreglo de valores en `pool.query(sql, values)`.
   **Nunca** concatenes ni uses template strings con datos del usuario. *Una sola consulta concatenada quita la mitad del puntaje del CRUD.*
   ```js
   // ✅ Bien
   await pool.query('SELECT * FROM vetcare.pets WHERE id = $1', [id]);
   // ❌ Mal (inyección SQL)
   await pool.query(`SELECT * FROM vetcare.pets WHERE id = ${id}`);
   ```
   Para búsquedas: `WHERE p.name ILIKE $1` con el valor `` `%${q}%` `` (el `%` va en el valor, no en el SQL).
2. Escribe siempre las tablas con el esquema: `vetcare.pets`, `vetcare.clients`, etc.
3. SQL escrito a mano, legible, con alias cortos (`p`, `c`, `b`, `s`) como en `routes/pets.js`.
4. **Reportes: sin subconsultas.** Se necesitan 4: (1) JOIN de 3+ tablas, (2) LEFT JOIN, (3) función de agregado + GROUP BY, (4) GROUP BY + HAVING.
5. Cada consulta nueva se copia también, con un comentario de qué hace, en **`sql/crud.sql`** (CRUD) o **`sql/reportes.sql`** (reportes, con la pregunta de negocio arriba).
6. No se modifican los scripts de `scripts/ddl/` (son del docente). La app se conecta solo con el usuario `vetcare_app` (no puede crear ni alterar tablas).

## Tabla `vetcare.pets`

| Columna | Tipo | Reglas |
| --- | --- | --- |
| `id` | INT identity | lo genera la BD (no se envía en INSERT) |
| `client_id` | INT, NOT NULL | FK a `vetcare.clients(id)` |
| `breed_id` | INT, NOT NULL | FK a `vetcare.breeds(id)` (la especie sale de `breeds.species_id`) |
| `name` | VARCHAR(60), NOT NULL | |
| `sex` | VARCHAR(10), NOT NULL | solo `'Macho'` o `'Hembra'` |
| `birth_date` | DATE | no puede ser futura |
| `weight_kg` | NUMERIC(5,2) | mayor que 0 |
| `color` | VARCHAR(40) | |
| `is_active` | BOOLEAN | por defecto `true` |
| `created_at` | TIMESTAMP | por defecto `NOW()` |

`vetcare.appointments.pet_id` y `vetcare.vaccinations.pet_id` apuntan a `pets(id)`: **no se puede borrar una mascota con citas o vacunas**.

## API: convenciones

- Rutas bajo `/api`: `/api/pets`, `/api/clients`, `/api/breeds`, `/api/reports/...`. Un archivo por recurso en `routes/`, registrado en `server.js`.
- Respuestas JSON. Códigos:
  - `200` lectura/actualización, `201` creado (devolver la fila con `RETURNING *`), `204` o `200` al borrar.
  - `400` datos inválidos → `{ "error": "mensaje claro en español" }`
  - `404` no existe → `{ "error": "Mascota no encontrada" }`
  - `409` error de llave foránea al borrar (código PostgreSQL **`23503`**) → `{ "error": "No se puede eliminar: la mascota tiene citas o vacunas registradas" }`
  - `500` error inesperado → mensaje genérico; el detalle solo en `console.error`.
- Siempre `try/catch` en cada ruta, como en `routes/pets.js`.
- Validar en el servidor **antes** de consultar (campos obligatorios, `sex`, peso > 0, fecha no futura, ids numéricos).

## Frontend

- Archivos estáticos en `public/` (servidos con `express.static('public')`): `index.html` (listado), `form.html` (crear/editar), `reportes.html`, más `css/` y `js/`.
- `fetch` a la API; mostrar al usuario los mensajes de `error` que devuelve el servidor (en especial el 409 al eliminar).
- Validaciones en el navegador además de las del servidor. Textos de la interfaz en español.
- Requisitos del docente para las pantallas: tabla con **nombres legibles, no ids** (dueño, raza, especie); **buscador** por al menos un campo; listas desplegables que **salen de la base**; **confirmación antes de eliminar**; **mensajes claros de éxito y de error**; la app no debe caerse. El diseño visual no se califica: prioriza que funcione.

## Forma de trabajar

1. Toma tu issue y muévelo a **En curso** en el tablero.
2. Crea una rama desde `main`: `feature/<tema>` (ej. `feature/pets-post`). **Nunca** trabajes directo en `main`.
3. Commits pequeños en estilo `tipo(alcance): descripción` (ej. `feat(pets): add POST endpoint`), como los que ya hay.
4. Prueba tu endpoint (navegador, `curl` o Thunder Client) contra la base de Neon antes de abrir el PR.
5. Abre un PR con **`Closes #N`** y 2 líneas explicando tu SQL. Muévelo a **En revisión**.
6. Otro compañero revisa (que el SQL esté parametrizado y funcione) y aprueba; se hace merge.
7. **Nunca subas `.env`** ni contraseñas: ya está en `.gitignore`; usa `.env.example` como plantilla.

## Para la IA

- Antes de escribir código, lee `routes/pets.js`, `db/pool.js` y `scripts/ddl/01_schema.sql`, y sigue su estilo.
- Haz solo lo que pide el issue; no reorganices carpetas ni cambies código de otros sin avisar.
- Explica el SQL que propongas: quien lo entrega tiene que poder defenderlo en la sustentación.
