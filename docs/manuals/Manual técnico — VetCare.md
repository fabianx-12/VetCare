# Manual técnico — VetCare

José Amaya · Fabian Cáceres · Santiago García · Gian Gómez — 10 de diciembre de 2026

## 1. Introducción

Este manual describe cómo está construido VetCare y cómo instalarlo, configurarlo, probarlo y mantenerlo. Está dirigido a quien vaya a desarrollar, desplegar o sustentar el proyecto. Todo lo que aquí se afirma se tomó del código del repositorio (https://github.com/fabianx-12/VetCare) y se comprobó ejecutando el backend contra una copia local de la base de datos creada con los scripts de `database/ddl/`.

**Alcance del proyecto.** VetCare es el proyecto final de Bases de Datos I. El módulo implementado es el CRUD de la tabla `vetcare.pets`, cuatro reportes SQL, un ingreso de demostración y un asistente (Patitas). La base de datos completa tiene 16 tablas (ver el diccionario de datos `diccionario_datos_vetcare.xlsx`).

## 2. Arquitectura

La aplicación tiene tres capas desacopladas:

| Capa | Tecnología | Responsabilidad |
| :-- | :-- | :-- |
| Frontend | HTML + CSS + JavaScript puro (módulos ES), sin framework ni paso de compilación | Pantallas, validación en el navegador y llamadas a la API con fetch |
| Backend | Node.js 18+ con Express ^5.3.0, librería pg ^8.23.1 y dotenv ^18.0.10 | API REST en `/api`, validación, SQL parametrizado y manejo de errores |
| Base de datos | PostgreSQL 16+ (Neon), esquema `vetcare` | Datos, llaves, restricciones y permisos |

**Flujo de una petición:** el navegador llama con fetch a `http://localhost:3000/api/...`; Express enruta hacia un controlador; el controlador valida los datos, ejecuta una consulta SQL escrita a mano con `pool.query(sql, values)` y responde JSON; si PostgreSQL devuelve un error, `errorHandler.js` lo traduce a un código HTTP y un mensaje claro.

**Restricciones del proyecto** (definidas en `AGENTS.md`): sin ORM, sin frameworks de frontend ni TypeScript, sin librerías de validación externas, y todo el SQL parametrizado con `$1, $2, ...`. Los diagramas de arquitectura, modelo ER y flujo de usuario están en `docs/diagrams/`.

## 3. Estructura del repositorio

```
VetCare/
├── backend/
│   ├── src/
│   │   ├── api/                  # Rutas (*.routes.js) y router principal (index.js)
│   │   ├── config/pool.js        # Pool de PostgreSQL (lee backend/.env)
│   │   ├── controllers/          # SQL y respuestas de cada recurso
│   │   ├── middlewares/errorHandler.js
│   │   ├── app.js                # Express, CORS, JSON y rutas
│   │   └── server.js             # Arranque y cierre ordenado
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── assets/                   # Íconos e imágenes de Patitas
│   ├── css/                      # styles.css, form.css, login.css
│   ├── js/api/                   # Cliente HTTP y funciones por recurso
│   ├── js/pages/                 # Lógica de cada pantalla
│   ├── js/ui/                    # Componentes compartidos y asistente
│   ├── pages/form.html           # Crear y editar mascotas
│   ├── ingreso.html  inicio.html  index.html  reportes.html
├── database/ddl/                 # 00 a 03: roles, esquema, datos y permisos
├── sql/                          # crud.sql y reportes.sql (SQL documentado)
├── docs/                         # diagrams/ y screenshots/
├── AGENTS.md  README.md
```

## 4. Instalación y puesta en marcha

### 4.1 Prerrequisitos

- Node.js 18 o superior y npm.
- Una instancia de PostgreSQL 16+ (por ejemplo, Neon) y un cliente SQL (`psql` o el SQL Editor de Neon).
- Python 3 o cualquier servidor estático para el frontend.

### 4.2 Clonar el repositorio

```bash
git clone https://github.com/fabianx-12/VetCare.git
cd VetCare
```

### 4.3 Crear la base de datos

Ejecuta los cuatro scripts de `database/ddl/` en este orden estricto.

**Advertencia:** `00_database_roles.sql` elimina y vuelve a crear la base `vetcare` y los roles, y `01_schema.sql` recrea el esquema. Úsalos solo en una base nueva o descartable: al repetirlos se pierden los datos. Las contraseñas del script 00 son de ejemplo; no las subas modificadas al repositorio.

Paso 1: roles y base de datos (conectado a la base por defecto, con el rol dueño del proyecto):

```bash
psql "<URL_CONEXION_NEONDB_OWNER>" -f database/ddl/00_database_roles.sql
```

Paso 2: esquema y tablas (conectado a la base vetcare):

```bash
psql "<URL_CONEXION_BD_VETCARE>" -f database/ddl/01_schema.sql
```

Paso 3: datos iniciales:

```bash
psql "<URL_CONEXION_BD_VETCARE>" -f database/ddl/02_seed.sql
```

Paso 4: permisos de la aplicación y verificación:

```bash
psql "<URL_CONEXION_BD_VETCARE>" -f database/ddl/03_permissions.sql
```

### 4.4 Configurar e iniciar el backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env` con las credenciales del rol `vetcare_app` (nunca con el dueño de la base):

```env
PORT=3000
DATABASE_URL=postgresql://vetcare_app:TU_CLAVE@TU_HOST/vetcare?sslmode=verify-full
CORS_ORIGIN=*
```

Inicia el servidor:

```bash
npm start
```

La consola muestra `Servidor VetCare escuchando en http://localhost:3000/api/pets`. Comprueba que responde:

```bash
curl http://localhost:3000/api/health
```

Respuesta esperada: `{"status":"ok","service":"vetcare-backend"}`.

### 4.5 Servir el frontend

En otra terminal:

```bash
cd frontend
python3 -m http.server 5500
```

Abre http://localhost:5500. Se redirige a `ingreso.html` hasta que haya sesión. Para ingresar usa el correo y la tarjeta profesional de un veterinario activo del seed (por ejemplo, diego.gomez@vetcare.com.co y MV-14309).

## 5. Configuración

| Dónde | Variable o constante | Valor por defecto | Descripción |
| :-- | :-- | :-- | :-- |
| `backend/.env` | `PORT` | 3000 | Puerto de la API |
| `backend/.env` | `DATABASE_URL` | sin valor | Cadena de conexión del rol `vetcare_app` |
| `backend/.env` | `CORS_ORIGIN` | `*` | Valor de `Access-Control-Allow-Origin` |
| `frontend/js/api/client.js` | `API_BASE_URL` | `http://localhost:3000/api` | Dirección de la API, fija en el código |

Notas importantes:

- `config/pool.js` carga `backend/.env` con una ruta absoluta relativa al archivo, así que funciona sin importar desde qué carpeta se inicie.
- `API_BASE_URL` está escrita directamente en el código del frontend. Para desplegar la API en otra dirección hay que cambiar esa constante.
- `app.js` responde las peticiones OPTIONS con 204 y permite los métodos GET, POST, PUT, PATCH, DELETE y OPTIONS y los encabezados Content-Type y Authorization.
- `server.js` captura SIGINT y SIGTERM: cierra el servidor HTTP y luego el pool de conexiones antes de terminar.

## 6. Base de datos

### 6.1 Roles y permisos

- `vetcare_admin`: dueño de la base y del esquema; crea tablas, carga datos y otorga permisos. No lo usa la aplicación.
- `vetcare_app`: usuario del backend con mínimo privilegio; solo SELECT, INSERT, UPDATE y DELETE sobre las tablas del esquema. No puede crear, alterar ni borrar tablas.

Todo vive en el esquema `vetcare`, y a `public` se le revoca CREATE. La base usa codificación UTF8.

### 6.2 Tablas y datos de ejemplo

| Tabla | Registros | Tabla | Registros |
| :-- | :-- | :-- | :-- |
| clients | 60 | services | 14 |
| species | 5 | appointment\_services | 280 |
| breeds | 27 | vaccines | 8 |
| pets | 85 | vaccinations | 121 |
| specialties | 6 | categories | 7 |
| veterinarians | 10 | suppliers | 7 |
| appointments | 180 | products | 42 |
| sales | 110 | sale\_items | 194 |

Total: 16 tablas, 92 columnas, 1.156 registros. El esquema tiene 16 llaves primarias (todas `INT GENERATED ALWAYS AS IDENTITY`), 17 llaves foráneas, 15 restricciones UNIQUE y 14 CHECK. No hay triggers ni vistas. Todas las llaves foráneas usan el comportamiento por defecto (NO ACTION), por eso PostgreSQL no deja borrar un registro con datos relacionados. El detalle campo por campo está en `diccionario_datos_vetcare.xlsx`.

### 6.3 Tablas que usa la aplicación hoy

`pets` (CRUD), `clients`, `breeds` y `species` (listas y búsqueda), `appointments`, `vaccinations` y `veterinarians` (reportes, ingreso y asistente) y `specialties` (ingreso). Las tablas de la tienda (productos, ventas, proveedores) existen en la base pero aún no tienen endpoints.

## 7. API REST

### 7.1 Convenciones

- URL base local: `http://localhost:3000/api`. Cuerpos de petición y respuesta en JSON.
- Todo error responde un objeto con una sola propiedad: `{ "error": "mensaje" }`.
- Los valores NUMERIC y los conteos de PostgreSQL llegan como **texto** en el JSON (por ejemplo, `"weight_kg": "4.50"` y `"total_mascotas": "51"`); el frontend debe convertirlos con Number cuando los necesite.
- Las fechas y horas llegan en formato ISO en UTC (por ejemplo, `2026-11-30T16:00:00.000Z`).
- Una ruta inexistente responde 404 con el texto `Ruta no encontrada: <método> <ruta>`.

### 7.2 Endpoints

| Método y ruta | Qué hace | Respuestas |
| :-- | :-- | :-- |
| `GET /api/health` | Estado del servicio | 200 |
| `POST /api/auth/login` | Ingreso de demostración (correo y tarjeta profesional) | 200, 400, 401 |
| `GET /api/pets` | Lista, busca (`q`) y pagina (`page`, `limit`) | 200, 400 |
| `GET /api/pets/:id` | Una mascota para ver o editar | 200, 400, 404 |
| `POST /api/pets` | Crea una mascota | 201, 400, 409 |
| `PUT /api/pets/:id` | Actualiza una mascota | 200, 400, 404, 409 |
| `DELETE /api/pets/:id` | Elimina una mascota | 200, 400, 404, 409 |
| `GET /api/clients` | Dueños para la lista del formulario (id, nombre, documento) | 200 |
| `GET /api/breeds` | Razas con su especie (id, raza, especie) | 200 |
| `GET /api/reports/citas-programadas` | Reporte 1 (JOIN de 4 tablas) | 200 |
| `GET /api/reports/sin-vacunas` | Reporte 2 (LEFT JOIN) | 200 |
| `GET /api/reports/especies` | Reporte 3 (agregado + GROUP BY) | 200 |
| `GET /api/reports/razas-frecuentes` | Reporte 4 (GROUP BY + HAVING) | 200 |
| `GET /api/veterinarians/:id/citas` | Citas programadas de un veterinario (asistente Patitas) | 200, 400 |

### 7.3 GET /api/pets

Parámetros opcionales:

| Parámetro | Regla |
| :-- | :-- |
| `q` | Texto a buscar con ILIKE en nombre de la mascota, nombre del dueño, raza y especie. Sin texto devuelve todo. |
| `page` | Entero positivo; por defecto 1. |
| `limit` | Entero entre 1 y 50; por defecto 10 al paginar. |

Sin `page` ni `limit` responde un arreglo con todas las filas. Si se envía cualquiera de los dos, responde un objeto paginado:

```bash
curl "http://localhost:3000/api/pets?q=luna&page=1&limit=2"
```

```json
{
  "data": [
    { "id": 1, "mascota": "Luna", "dueno": "Sofía Rodríguez Salazar", "raza": "Persa", "especie": "Gato", "sexo": "Hembra", "activa": true }
  ],
  "total": 6,
  "page": 1,
  "limit": 2,
  "totalPages": 3
}
```

Un `page` o `limit` inválido responde 400 (por ejemplo, limit=99: El tamaño de página (limit) debe ser un entero entre 1 y 50). El orden es siempre por `id`.

### 7.4 POST /api/pets y PUT /api/pets/:id

Ambos reciben el mismo cuerpo JSON y devuelven la fila completa (`RETURNING *`): 201 al crear y 200 al actualizar.

```bash
curl -X POST http://localhost:3000/api/pets -H "Content-Type: application/json" -d '{"client_id":1,"breed_id":1,"name":"Prueba","sex":"Macho","weight_kg":4.5}'
```

| Campo | Obligatorio | Validación del servidor |
| :-- | :-- | :-- |
| `client_id` | Sí | Entero positivo |
| `breed_id` | Sí | Entero positivo |
| `name` | Sí | No vacío; máximo 60 caracteres |
| `sex` | Sí | Exactamente Macho o Hembra |
| `birth_date` | No | Formato YYYY-MM-DD, fecha real y no futura |
| `weight_kg` | No | Número mayor que 0 y hasta 999.99, con máximo dos decimales |
| `color` | No | Texto de máximo 40 caracteres |
| `is_active` | No | Booleano; por defecto true |

El cuerpo debe ser un objeto JSON. Si algo falla responde 400 con el mensaje específico del campo. Si `client_id` o `breed_id` no existen, PostgreSQL lanza el error 23503 y la API responde 409 con El dueño o la raza seleccionados no existen. En PUT, si el id no existe responde 404 (Mascota no encontrada).

### 7.5 DELETE /api/pets/:id

Elimina la mascota y responde 200 con `{ message, pet }`. Si la mascota tiene citas o vacunas, la llave foránea lo impide y responde 409:

```json
{ "error": "No se puede eliminar: la mascota tiene citas o vacunas registradas" }
```

### 7.6 POST /api/auth/login

Cuerpo: `{ "email": "...", "password": "..." }`, donde password es la tarjeta profesional. El servidor compara sin distinguir mayúsculas y solo acepta veterinarios con `is_active = TRUE`.

- 200: `{ "id": 1, "nombre": "Diego Gómez Muñoz", "email": "diego.gomez@vetcare.com.co", "especialidad": "Medicina general" }`.
- 400: faltan datos (El correo y la contraseña son obligatorios) o son demasiado largos (correo más de 120 o contraseña más de 20 caracteres).
- 401: Correo o contraseña incorrectos, el mismo mensaje si falla cualquiera de los dos.

### 7.7 Manejo de errores

`middlewares/errorHandler.js` centraliza los errores no previstos y traduce los códigos de PostgreSQL:

| Código PostgreSQL | Significado | HTTP | Mensaje |
| :-- | :-- | :-- | :-- |
| 23505 | Valor UNIQUE repetido | 409 | Ya existe un registro con ese valor único |
| 23503 | Violación de llave foránea | 409 | No se puede completar la operación porque tiene registros relacionados |
| 23514 | Violación de CHECK | 400 | Los datos enviados no cumplen con el formato o restricciones válidas |
| 22P02 | Formato inválido | 400 | Mismo mensaje que 23514 |
| Otro | Error inesperado | 500 (o `err.status`) | El `publicMessage` del controlador o Error interno del servidor |

El detalle técnico del error se escribe solo en la consola del servidor (`console.error`), no se envía al cliente. Los controladores de pets traducen el 23503 con mensajes propios (dueño o raza inexistentes al guardar, citas o vacunas al eliminar).

## 8. Organización del backend

Cada recurso tiene dos archivos: `api/<recurso>.routes.js` (rutas) y `controllers/<recurso>.controller.js` (lógica). `api/index.js` monta todo bajo `/api`.

Patrón de cada controlador:

1. Validar los datos de entrada (devuelve 400 sin tocar la base).
2. Ejecutar una consulta SQL escrita a mano y parametrizada: `pool.query(sql, values)`. Los valores nunca se concatenan en el texto SQL; en la búsqueda el `%` va dentro del valor (`%luna%`).
3. Responder con `res.json(...)` o pasar el error a `next(error)` con un `publicMessage` legible.

Convenciones de SQL del equipo: tablas siempre con esquema (`vetcare.pets`), alias T1, T2, T3 en el orden de aparición, INNER JOIN completo con su ON en la línea de abajo y cada cláusula en su propia línea. Cada consulta nueva se copia también a `sql/crud.sql` o `sql/reportes.sql`, con un comentario que explique qué hace.

### Reportes (controllers/reports.controller.js)

| Endpoint | Técnica SQL | Regla clave |
| :-- | :-- | :-- |
| `/citas-programadas` | INNER JOIN de pets, appointments, veterinarians y clients | `status = 'Programada'`, ordenado por fecha |
| `/sin-vacunas` | LEFT JOIN de pets con vaccinations | `is_active = TRUE AND T3.id IS NULL` |
| `/especies` | COUNT, AVG, MIN y MAX con GROUP BY | Solo mascotas activas |
| `/razas-frecuentes` | GROUP BY con HAVING | `HAVING COUNT(T1.id) > 4`, solo activas |

Con los datos del seed devuelven 13, 20, 5 y 5 filas respectivamente.

## 9. Frontend

Cada pantalla es un HTML que carga su módulo con `<script type="module">`. Las llamadas a la API van siempre por `js/api/*.api.js`, nunca con fetch suelto en la página.

| Pantalla | HTML | Lógica |
| :-- | :-- | :-- |
| Ingreso | `ingreso.html` | `js/pages/ingreso.page.js` |
| Inicio | `inicio.html` | `js/pages/inicio.page.js` |
| Mascotas | `index.html` | `js/pages/pets.page.js` |
| Formulario | `pages/form.html` | `js/pages/form.page.js` |
| Reportes | `reportes.html` | `js/pages/reports.page.js` |

Piezas compartidas:

- `js/api/client.js`: función `apiRequest(endpoint, options)`. Agrega el encabezado JSON, lee la respuesta y, si el servidor responde con error, lanza un Error con el mensaje del servidor y la propiedad `status`.
- `js/ui/ui.js`: tema claro y oscuro, usuario conectado, notificaciones (toast), avisos (banner), tooltip y gráfico de barras.
- `js/ui/assistant.js`: el asistente Patitas. Funciona con botones y palabras clave (sin inteligencia artificial) y consume los mismos endpoints que las pantallas.

Almacenamiento en el navegador:

| Clave | Almacenamiento | Contenido |
| :-- | :-- | :-- |
| `vetcare-user` | sessionStorage | Veterinario que ingresó (JSON); vale solo en esa pestaña |
| `vetcare-theme` | localStorage | Tema elegido (light o dark) |
| `vetcare-flash` | sessionStorage | Mensaje de éxito para mostrar al volver al listado |

El `<head>` de cada página redirige a `ingreso.html` si no existe `vetcare-user`, y `ingreso.html` redirige a `inicio.html` si ya existe. La pantalla de mascotas lee `q`, `page` y `limit` de la dirección; el tamaño de página solo acepta 10, 20 o 50. La edición se abre con `pages/form.html?id=<id>`.

## 10. Seguridad y limitaciones conocidas

- **Ingreso de demostración:** no hay tabla de usuarios ni contraseñas. La contraseña es la tarjeta profesional del veterinario. No está pensado para producción.
- **La API no exige sesión:** el control de acceso está solo en el frontend. Cualquiera que conozca la dirección de la API puede llamar a todos los endpoints sin ingresar (se comprobó con curl). No hay tokens ni cabecera de autorización.
- **CORS abierto:** `CORS_ORIGIN=*` permite peticiones desde cualquier origen. En un despliegue real debe limitarse al dominio del frontend.
- **Inyección SQL:** todas las consultas son parametrizadas. Un usuario puede escribir `%` o `_` en la búsqueda y actuarán como comodines de ILIKE; no es una inyección, solo amplía la búsqueda.
- **Principio de mínimo privilegio:** la aplicación se conecta con `vetcare_app`, que no puede alterar la estructura. La conexión usa `sslmode=verify-full`.
- **Secretos:** `backend/.env` no debe subirse al repositorio y las contraseñas del script 00 son de ejemplo.
- **Dirección de la API fija** en `client.js` y sin pruebas automáticas: el único script de npm es `start`.
- **Alcance:** solo `pets` tiene CRUD; clientes y razas son de lectura; la tienda y la agenda de citas aún no tienen endpoints propios.

## 11. Verificación manual

No hay pruebas automáticas, así que esta lista sirve para comprobar el backend después de un cambio. Resultados obtenidos con los datos del seed:

| Petición | Resultado esperado |
| :-- | :-- |
| `GET /api/health` | 200 |
| `POST /api/auth/login` con diego.gomez@vetcare.com.co y mv-14309 | 200 con el veterinario |
| `POST /api/auth/login` con tarjeta incorrecta | 401 |
| `POST /api/auth/login` con cuerpo vacío | 400 |
| `GET /api/pets?page=1&limit=99` | 400 |
| `GET /api/pets/abc` | 400 |
| `GET /api/pets/9999` | 404 |
| `POST /api/pets` sin sexo | 400 |
| `POST /api/pets` con fecha de nacimiento 2999-01-01 | 400 |
| `POST /api/pets` con `client_id` 9999 | 409 |
| `POST /api/pets` válido | 201 |
| `DELETE /api/pets/1` (tiene citas o vacunas) | 409 |
| `DELETE /api/pets/<id de la nueva>` | 200 |
| `GET /api/pets` con `page=1&limit=1` | total 85 |
| `GET /api/clients` / `GET /api/breeds` | 60 / 27 filas |
| `GET /api/nada` | 404 |

## 12. Solución de problemas

| Síntoma | Causa probable | Qué revisar |
| :-- | :-- | :-- |
| Respuestas 500 como No se pudo consultar las mascotas | El backend no llega a la base o faltan permisos | Mira la consola del servidor (el mensaje real aparece ahí, por ejemplo ECONNREFUSED); revisa `DATABASE_URL`, que el host sea accesible y que se hayan ejecutado los 4 scripts |
| El navegador no carga datos y la consola muestra un error de red o CORS | El backend no está en marcha, o la API no está en `API_BASE_URL` | Prueba `curl http://localhost:3000/api/health` y revisa `client.js` y `CORS_ORIGIN` |
| La app vuelve siempre a Ingreso | No hay `vetcare-user` en sessionStorage | Inicia sesión en la misma pestaña; no abras la página en incógnito sin ingresar |
| 401 al ingresar con datos que parecen correctos | El veterinario está inactivo o el correo o la tarjeta no coinciden | Consulta la tabla `vetcare.veterinarians` |
| `npm start` no encuentra `DATABASE_URL` | Falta `backend/.env` | Copia `.env.example` a `.env` dentro de `backend/` |
| Error al correr 00\_database\_roles.sql | Se ejecutó con un rol sin permiso para crear roles y bases | Usa el rol dueño del proyecto (por ejemplo, `neondb_owner`) |

## 13. Flujo de trabajo del equipo

El equipo (cuatro desarrolladores) organiza las tareas con issues del repositorio y un tablero Kanban. Flujo:

1. Tomar el issue y moverlo a En curso.
2. Crear una rama desde `main` con el nombre `feature/<tema>` (por ejemplo, `feature/pets-post`). Nunca se trabaja directo en `main`.
3. Abrir un Pull Request con `Closes #N` en la descripción.
4. Mover el issue a En revisión: un compañero revisa el PR.
5. Hacer merge y mover el issue a Hecho.

Reglas adicionales (`AGENTS.md`): no agregar dependencias sin acordarlo con el equipo, no modificar los scripts versionados de `database/ddl/` y documentar cada consulta nueva en `sql/`.
