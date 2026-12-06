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
   Para búsquedas: `WHERE T1.name ILIKE $1` con el valor `` `%${q}%` `` (el `%` va en el valor, no en el SQL).
2. Escribe siempre las tablas con el esquema: `vetcare.pets`, `vetcare.clients`, etc.
3. SQL escrito a mano y legible, **con el formato que vimos en clase** (el SQL a mano se califica):
   - Alias `T1`, `T2`, `T3`... en el orden en que aparecen las tablas (`T1` = la tabla del `FROM`).
   - `INNER JOIN` escrito completo (o `LEFT JOIN`), con su `ON` en la línea de abajo.
   - Cada cláusula (`SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`) en su propia línea y su contenido indentado debajo.
   - En `GROUP BY`, el id de la tabla más las columnas que se muestran.
   ```sql
   SELECT
       T1.id,
       T1.name AS mascota,
       T2.first_name || ' ' || T2.last_name AS dueno
   FROM
       vetcare.pets T1
       INNER JOIN vetcare.clients T2
       ON T1.client_id = T2.id
   WHERE
       T1.id = $1;
   ```
   Ejemplo completo: el reporte 3 en `sql/reportes.sql`.
4. **Reportes: sin subconsultas.** Se necesitan 4: (1) JOIN de 3+ tablas, (2) LEFT JOIN, (3) función de agregado + GROUP BY, (4) GROUP BY + HAVING.
5. Cada consulta nueva se copia también, con un comentario de qué hace, en **`sql/crud.sql`** (CRUD) o **`sql/reportes.sql`** (carpeta `sql/` en la raíz del repo) (reportes, con la pregunta de negocio arriba).
6. No se modifican los scripts de `database/ddl/` (son del docente). La app se conecta solo con el usuario `vetcare_app` (no puede crear ni alterar tablas).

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

## Estructura del repo (dónde va cada cosa)

```text
backend/                 API (se ejecuta con: cd backend && npm install && npm start)
  .env                   conexión de vetcare_app (NO se sube; plantilla: backend/.env.example)
  src/app.js             Express: CORS, JSON, monta /api y el manejo de errores
  src/server.js          arranca el servidor (puerto 3000)
  src/config/pool.js     pool de pg
  src/routes/index.js    enrutador /api: aquí se registra cada recurso nuevo
  src/routes/*.routes.js solo define rutas y llama al controlador
  src/controllers/*.controller.js  aquí van las consultas SQL y la respuesta
  src/middlewares/errorHandler.js  traduce errores (404 y códigos de PostgreSQL)
frontend/                HTML/CSS/JS puro (se sirve aparte, ej. Live Server o python3 -m http.server 5500)
  index.html             listado de mascotas
  pages/                 otras pantallas: pages/pet-form.html (crear/editar), pages/reportes.html
  css/styles.css         estilos compartidos
  js/api/client.js       apiRequest(): fetch a http://localhost:3000/api, lanza Error con el mensaje del servidor
  js/api/*.api.js        una función por endpoint (pets.api.js, clients.api.js, breeds.api.js, reports.api.js)
  js/pages/*.page.js     lógica de cada pantalla (módulos ES con import/export)
database/ddl/            scripts del docente (no tocar)
sql/                     crud.sql y reportes.sql (entregables)
docs/diagrams/           diagramas
```

Recursos nuevos: crear `controllers/<recurso>.controller.js` + `routes/<recurso>.routes.js` y registrarlo en `routes/index.js` (ej. `router.use('/clients', clientsRouter)`). Reportes: `reports.controller.js` + `reports.routes.js` en `/api/reports/...`.

## API: convenciones

- Rutas bajo `/api`: `/api/pets`, `/api/clients`, `/api/breeds`, `/api/reports/...`.
- El controlador hace `try/catch` y en el `catch` asigna `error.publicMessage = '...'` y llama `next(error)`, como `getAllPets`. El `errorHandler` responde por códigos de PostgreSQL: `23503` → 409, `23505` → 409, `23514`/`22P02` → 400; el resto → 500 con `publicMessage`.
- Para un mensaje específico (ej. al borrar mascota), responde tú mismo en el controlador antes de `next`:
  `if (error.code === '23503') return res.status(409).json({ error: 'No se puede eliminar: la mascota tiene citas o vacunas registradas' });`
- Respuestas JSON. Códigos:
  - `200` lectura/actualización, `201` creado (devolver la fila con `RETURNING *`), `200` al borrar con mensaje.
  - `400` datos inválidos → `{ "error": "mensaje claro en español" }`
  - `404` no existe → `{ "error": "Mascota no encontrada" }` (si `result.rowCount === 0`)
  - `409` llave foránea (`23503`), `500` error inesperado (detalle solo en `console.error`).
- Validar en el servidor **antes** de consultar (campos obligatorios, `sex`, peso > 0, fecha no futura, ids numéricos).

## Frontend

- Cada pantalla: un HTML (`index.html` o `pages/*.html`) que carga su `js/pages/*.page.js` con `<script type="module">`. Las llamadas a la API van siempre por `js/api/*.api.js` (nunca `fetch` suelto en la página).
- Mostrar al usuario el mensaje de `error` del servidor (`apiRequest` lo lanza como `Error`), en especial el 409 al eliminar.
- Validaciones en el navegador además de las del servidor. Textos de la interfaz en español. Usar `textContent`, no `innerHTML` con datos.
- La **búsqueda** debe hacerse en SQL (`GET /api/pets?q=...` con `ILIKE $1`), no solo filtrando en el navegador.
- Requisitos del docente para las pantallas: tabla con **nombres legibles, no ids** (dueño, raza, especie); **buscador** por al menos un campo; listas desplegables que **salen de la base**; **confirmación antes de eliminar**; **mensajes claros de éxito y de error**; la app no debe caerse. El diseño visual no se califica: prioriza que funcione.

## Forma de trabajar

1. Toma tu issue y muévelo a **En curso** en el tablero.
2. Crea una rama desde `main`: `feature/<tema>` (ej. `feature/pets-post`). **Nunca** trabajes directo en `main`.
3. Commits pequeños en estilo `tipo(alcance): descripción` (ej. `feat(pets): add POST endpoint`), como los que ya hay.
4. Prueba tu endpoint (navegador, `curl` o Thunder Client) contra la base de Neon antes de abrir el PR, y la pantalla abriendo el frontend con el backend encendido.
5. Abre un PR con **`Closes #N`** y 2 líneas explicando tu SQL. Muévelo a **En revisión**.
6. Otro compañero revisa (que el SQL esté parametrizado y funcione) y aprueba; se hace merge.
7. **Nunca subas `backend/.env`** ni contraseñas: ya está en `.gitignore`; usa `backend/.env.example` como plantilla.

## Para la IA

- Antes de escribir código, lee `backend/src/controllers/pets.controller.js`, `backend/src/middlewares/errorHandler.js`, `frontend/js/api/client.js`, `frontend/js/pages/pets.page.js` y `database/ddl/01_schema.sql`, y sigue su estilo.
- Haz solo lo que pide el issue; no reorganices carpetas ni cambies código de otros sin avisar.
- Explica el SQL que propongas: quien lo entrega tiene que poder defenderlo en la sustentación.
