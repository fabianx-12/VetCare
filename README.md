# VetCare

> Sistema de gestión integral para clínica veterinaria: API REST en Node.js + Express y frontend modular desacoplado sobre PostgreSQL 16+ (Neon) con diseño relacional normalizado, control de acceso por mínimo privilegio y SQL escrito a mano.

![Node.js](https://img.shields.io/badge/Node.js-Express%205.3-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%2B%20(Neon)-4169E1?logo=postgresql&logoColor=white)
![Driver](https://img.shields.io/badge/DB%20Driver-pg%208.23%20(Sin%20ORM)-003B57)
![Estado](https://img.shields.io/badge/Módulo%20Activo-Grupo%201%20(%2Fapi%2Fpets)-blue)

---

## Tabla de contenidos

- [Descripción general](#descripción-general)
- [Estado actual y alcance](#estado-actual-y-alcance)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura del sistema](#arquitectura-del-sistema)
- [Modelo de datos](#modelo-de-datos)
- [Seguridad y roles en base de datos](#seguridad-y-roles-en-base-de-datos)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y puesta en marcha](#instalación-y-puesta-en-marcha)
- [Documentación de la API](#documentación-de-la-api)
- [Manuales y diccionario de datos](#manuales-y-diccionario-de-datos)
- [Flujo funcional y manejo de errores](#flujo-funcional-y-manejo-de-errores)
- [Entrega Avance 2](#entrega-avance-2-8-dic)
- [Capturas](#capturas)
- [Organización del equipo](#organización-del-equipo)
- [Integrantes](#integrantes)

---

## Descripción general

**VetCare** es una aplicación web diseñada como proyecto de Bases de Datos para administrar los procesos operativos y comerciales de una clínica veterinaria:

- **Gestión clínica:** registro de clientes (propietarios), catálogo de especies y razas, historial de mascotas, veterinarios por especialidad, agenda de citas médicas y detalle de servicios prestados.
- **Control sanitario:** catálogo de vacunas por especie y registro de dosis aplicadas con fecha de refuerzo y número de lote.
- **Tienda e inventario:** categorías, proveedores, catálogo de productos con control de existencias (`stock`), registro de ventas, métodos de pago y detalle por ítem vendido.

---

## Estado actual y alcance

El repositorio separa de forma independiente el **backend**, el **frontend**, los **scripts de base de datos** y la **documentación técnica**:

| Componente | Estado | Detalle |
| :--- | :--- | :--- |
| Scripts DDL, roles, permisos y seed | Implementado | 4 scripts SQL en [`database/ddl/`](./database/ddl/) para PostgreSQL 16+ (Neon) |
| Modelos y diagramas de diseño | Implementado | Arquitectura, modelo ER y flujo de usuario en [`docs/diagrams/`](./docs/diagrams/) |
| Backend (Express + `pg.Pool`) | Implementado | Arquitectura por capas en [`backend/`](./backend/) (`config/pool.js`, `controllers/`, `api/`, `middlewares/`, `app.js`, `server.js`) |
| CRUD de `vetcare.pets` | Implementado (Avance 2) | `GET`, `GET /:id`, `POST`, `PUT`, `DELETE` en [`pets.controller.js`](./backend/src/controllers/pets.controller.js), SQL a mano y parametrizado (`$1, $2...`) |
| Manejo de errores | Implementado (Avance 2) | Validación previa (400), 404, 409 al borrar mascota con citas o vacunas, códigos de PostgreSQL en [`errorHandler.js`](./backend/src/middlewares/errorHandler.js) |
| Pantallas | Implementado | Ingreso de demostración, inicio, listado y formulario de mascotas, y página de los cuatro reportes en [`frontend/`](./frontend/) |
| CRUD y documentación SQL | Implementado | Consultas parametrizadas del CRUD en [`sql/crud.sql`](./sql/crud.sql) y cuatro reportes en [`sql/reportes.sql`](./sql/reportes.sql) |

---

## Stack tecnológico

| Capa | Tecnología | Versión / Notas |
| :--- | :--- | :--- |
| **Backend** | Node.js + Express | `express@^5.3.0` |
| **Acceso a datos** | `node-postgres` (`pg`) | `pg@^8.23.1` — consultas SQL escritas a mano (sin ORM) |
| **Configuración** | `dotenv` | `dotenv@^18.0.10` |
| **Frontend** | HTML5 + CSS3 + JavaScript (ES Modules) | Cliente desacoplado mediante `fetch()` |
| **Base de datos** | PostgreSQL 16+ (Neon) | Esquema dedicado `vetcare`, conexión SSL (`sslmode=verify-full`) |

---

## Arquitectura del sistema

La aplicación sigue una arquitectura cliente-servidor desacoplada en tres capas (Frontend en navegador, API REST en Node.js + Express y PostgreSQL en la nube con Neon):

![Arquitectura de VetCare](./docs/diagrams/arquitectura.png)

### Principios de diseño

1. **Separación backend / frontend:** el backend expone únicamente la API REST bajo `/api`, mientras que el frontend reside en [`frontend/`](./frontend/) como aplicación cliente independiente.
2. **Sin ORM ni concatenación de strings:** las consultas SQL se escriben manualmente y se parametrizan (`$1`, `$2`, ...) usando el pool de [`backend/src/config/pool.js`](./backend/src/config/pool.js).
3. **Separación de responsabilidades en backend:** [`api/`](./backend/src/api/) define los endpoints, [`controllers/`](./backend/src/controllers/) ejecuta las consultas y responde, [`middlewares/`](./backend/src/middlewares/) centraliza errores y `404`, y [`config/`](./backend/src/config/) gestiona la conexión a PostgreSQL.
4. **Separación de credenciales:** la cadena de conexión vive únicamente en `backend/.env` (ignorado por Git), usando [`backend/.env.example`](./backend/.env.example) como plantilla.

---

## Modelo de datos

Toda la estructura reside dentro del esquema **`vetcare`** en la base de datos **`vetcare`** (nada se crea en `public`). El esquema cuenta con **16 tablas** agrupadas en **4 módulos**:

![Modelo Entidad-Relación de VetCare](./docs/diagrams/modelo_er.png)

### Resumen de módulos y tablas

| Módulo | Tabla | Descripción | Registros semilla |
| :--- | :--- | :--- | :---: |
| **Clientes y mascotas** | `vetcare.clients` | Propietarios (documento único, correo único, ciudad por defecto `'Bogotá'`) | 60 |
| | `vetcare.species` | Catálogo de especies (Perro, Gato, Ave, Conejo, Hámster) | 5 |
| | `vetcare.breeds` | Razas asociadas a cada especie (`UNIQUE (species_id, name)`) | 27 |
| | `vetcare.pets` | Pacientes (`sex`: `'Macho'` \| `'Hembra'`, `weight_kg > 0`, `birth_date <= CURRENT_DATE`) | 85 |
| **Veterinarios y citas** | `vetcare.specialties` | Especialidades médicas veterinarias | 6 |
| | `vetcare.veterinarians` | Médicos veterinarios con documento, tarjeta profesional y correo únicos | 10 |
| | `vetcare.services` | Catálogo de servicios médicos y estéticos con tarifa (`price >= 0`) | 14 |
| | `vetcare.appointments` | Citas médicas (`status`: `'Programada'` \| `'Completada'` \| `'Cancelada'`) | 180 |
| | `vetcare.appointment_services` | Tabla intermedia N:M entre citas y servicios (`quantity > 0`, `unit_price >= 0`) | 280 |
| **Vacunación** | `vetcare.vaccines` | Catálogo de vacunas por especie e intervalo de refuerzo en días | 8 |
| | `vetcare.vaccinations` | Registro de aplicación (`next_dose_on > applied_on`, `batch_number`) | 121 |
| **Tienda (inventario y ventas)** | `vetcare.categories` | Categorías de productos de la tienda | 7 |
| | `vetcare.suppliers` | Proveedores identificados por `tax_id` (NIT) único | 7 |
| | `vetcare.products` | Productos con `sku` único, `sale_price > 0` y `stock >= 0` | 42 |
| | `vetcare.sales` | Cabecera de ventas (`payment_method`: `'Efectivo'` \| `'Tarjeta'` \| `'Transferencia'` \| `'Nequi'`) | 110 |
| | `vetcare.sale_items` | Detalle N:M de productos por venta (`quantity > 0`, `unit_price > 0`) | 194 |

> **Nota sobre los datos semilla ([`02_seed.sql`](./database/ddl/02_seed.sql)):** los datos ficticios (fecha de referencia `23/11/2026`) incluyen intencionalmente clientes sin mascotas, mascotas sin citas ni vacunas registradas, productos sin ventas y citas tanto programadas como canceladas para validar consultas con `LEFT JOIN` y filtros de estado.

---

## Seguridad y roles en base de datos

El acceso a PostgreSQL aplica el **principio de mínimo privilegio** mediante dos roles configurados en [`00_database_roles.sql`](./database/ddl/00_database_roles.sql) y [`03_permissions.sql`](./database/ddl/03_permissions.sql):

| Rol | Propósito | Alcance y permisos |
| :--- | :--- | :--- |
| **`vetcare_admin`** | Administración / DBA | Dueño de la base de datos `vetcare` y del esquema `vetcare`. Ejecuta DDL, carga datos iniciales y otorga privilegios. **Nunca lo usa la aplicación.** |
| **`vetcare_app`** | Backend (API REST) | Tiene `search_path = vetcare`, permiso `CONNECT` sobre `vetcare`, `USAGE` sobre el esquema `vetcare` y únicamente `SELECT, INSERT, UPDATE, DELETE` sobre las tablas (además de `USAGE, SELECT` en secuencias y privilegios por defecto). **No puede crear, alterar, truncar ni eliminar tablas.** |

Adicionalmente, el script [`01_schema.sql`](./database/ddl/01_schema.sql) revoca el permiso `CREATE ON SCHEMA public` para `PUBLIC`, evitando la creación accidental de objetos fuera del esquema `vetcare`.

---

## Estructura del proyecto

```text
VetCare/
├── backend/
│   ├── src/
│   │   ├── api/                     # Rutas para auth, catálogos, mascotas, reportes y veterinarios
│   │   ├── config/pool.js           # Pool PostgreSQL (lee backend/.env)
│   │   ├── controllers/             # Consultas SQL y respuestas de la API
│   │   ├── middlewares/errorHandler.js
│   │   ├── app.js                   # Express, CORS, JSON y rutas
│   │   └── server.js                # Inicio y cierre del servidor
│   ├── .env.example                 # Plantilla de configuración
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── assets/                      # Íconos e imágenes de Patitas
│   ├── css/                         # Estilos compartidos, formulario e ingreso
│   ├── js/
│   │   ├── api/                     # Cliente HTTP y funciones por recurso
│   │   ├── pages/                   # Lógica de ingreso, inicio, mascotas y reportes
│   │   └── ui/                      # Componentes compartidos y asistente
│   ├── pages/form.html              # Crear y editar mascotas
│   ├── ingreso.html                 # Ingreso de demostración
│   ├── inicio.html                  # Resumen de la clínica
│   ├── index.html                   # Listado de mascotas
│   └── reportes.html                # Página de los cuatro reportes
├── database/ddl/                    # Roles, esquema, datos semilla y permisos
├── docs/
│   ├── diagrams/                    # Arquitectura, modelo ER y flujo
│   ├── manuals/                     # Manuales y diccionario de datos
│   └── screenshots/                 # Capturas de las pantallas
├── sql/
│   ├── crud.sql                     # Consultas del CRUD documentadas
│   └── reportes.sql                 # Preguntas de negocio y consultas
├── AGENTS.md
├── .gitignore
└── README.md
```

---

## Instalación y puesta en marcha

### Prerrequisitos

- **Node.js** (v18 o superior; compatible con Express 5) y **npm**.
- Una instancia de **PostgreSQL 16+** (por ejemplo, **Neon**) y un cliente SQL como `psql` o el SQL Editor de Neon.

### 1. Clonar el repositorio

```bash
git clone https://github.com/fabianx-12/VetCare.git
cd VetCare
```

### 2. Provisionar la base de datos

Ejecuta los scripts de [`database/ddl/`](./database/ddl/) en el **orden estricto** indicado a continuación:

> **Advertencia:** `00_database_roles.sql` elimina y vuelve a crear la base `vetcare` y los roles; `01_schema.sql` recrea el esquema. Ejecútalos solo al provisionar una base nueva o descartable: al repetirlos se pierden los datos existentes. Las contraseñas del script 00 son de ejemplo; reemplázalas solo en una copia local no versionada o cambia las claves de los roles en Neon. No subas contraseñas ni modifiques los scripts versionados de `database/ddl/`.

1. **Roles y base de datos** (conectado a la base por defecto, p. ej. `neondb`, con el rol dueño del proyecto como `neondb_owner`):

   ```bash
   psql "<URL_CONEXION_NEONDB_OWNER>" -f database/ddl/00_database_roles.sql
   ```

2. **Esquema y tablas** (conectado ya a la base de datos `vetcare`):

   ```bash
   psql "<URL_CONEXION_BD_VETCARE>" -f database/ddl/01_schema.sql
   ```

3. **Datos iniciales**:

   ```bash
   psql "<URL_CONEXION_BD_VETCARE>" -f database/ddl/02_seed.sql
   ```

4. **Permisos de aplicación y verificación**:

   ```bash
   psql "<URL_CONEXION_BD_VETCARE>" -f database/ddl/03_permissions.sql
   ```

### 3. Configurar e iniciar el backend

1. Entra a la carpeta `backend/` e instala las dependencias:

   ```bash
   cd backend
   npm install
   ```

2. Crea el archivo `backend/.env` a partir de [`backend/.env.example`](./backend/.env.example) utilizando las credenciales del rol **`vetcare_app`**:

   ```bash
   cp .env.example .env
   ```

   ```env
   PORT=3000
   DATABASE_URL=postgresql://vetcare_app:TU_CLAVE@TU_HOST/vetcare?sslmode=verify-full
   CORS_ORIGIN=*
   ```

3. Inicia el servidor:

   ```bash
   npm start
   ```

   El backend quedará escuchando en `http://localhost:3000` (endpoint principal en `http://localhost:3000/api/pets`).

### 4. Ejecutar el frontend

En otra terminal, sirve la carpeta [`frontend/`](./frontend/) con cualquier servidor estático local (por ejemplo, la extensión **Live Server** de VS Code o Python):

```bash
cd frontend
python3 -m http.server 5500
```

Luego abre `http://localhost:5500` en el navegador.

La página de mascotas redirige al ingreso si no hay una sesión de demostración en el navegador. Para ingresar, usa el correo y la tarjeta profesional de un veterinario activo incluido en los datos semilla. Este flujo solo identifica al usuario con datos existentes: no hay contraseñas almacenadas ni autenticación adecuada para producción.

---

## Documentación de la API

**URL base local:** `http://localhost:3000/api`

### Endpoints implementados

#### `GET /api/health`

Verifica el estado del servicio backend:

```json
{
  "status": "ok",
  "service": "vetcare-backend"
}
```

#### `GET /api/pets`

Retorna las mascotas con nombre del dueño, raza, especie, sexo y estado. Sin parámetros de paginación devuelve un arreglo; admite búsqueda en SQL mediante `q` y paginación con `page` y `limit`.

**Ejemplo de petición:**

```bash
curl "http://localhost:3000/api/pets?q=luna&page=1&limit=10"
```

**Respuesta paginada (`200 OK`):**

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

`q` busca por mascota, dueño, raza o especie mediante `ILIKE`. Al activar la paginación, los valores predeterminados son `page=1` y `limit=10`; el tamaño máximo es 50. Por ejemplo, `GET /api/pets` devuelve un arreglo sin paginación; `GET /api/pets?page=1` activa la respuesta paginada.

### Otros endpoints

| Método y ruta | Qué hace | Respuestas |
| :--- | :--- | :--- |
| `POST /api/auth/login` | Ingreso de demostración con correo y tarjeta profesional de un veterinario activo; no es autenticación segura. | 200, 400, 401 |
| `GET /api/pets?q=texto` | Busca por mascota, dueño, raza o especie (`ILIKE`) en SQL. | 200 |
| `GET /api/pets?page=1&limit=10` | Lista mascotas paginadas; admite combinar `q`. Responde `{ data, total, page, limit, totalPages }`. | 200, 400 |
| `GET /api/pets/:id` | Consulta una mascota para ver o editar. | 200, 400, 404 |
| `POST /api/pets` | Registra una mascota y devuelve la fila creada. | 201, 400, 409 |
| `PUT /api/pets/:id` | Actualiza una mascota. | 200, 400, 404, 409 |
| `DELETE /api/pets/:id` | Elimina una mascota; devuelve 409 si tiene citas o vacunas asociadas. | 200, 400, 404, 409 |
| `GET /api/clients`, `GET /api/breeds` | Listas desplegables del formulario. | 200 |
| `GET /api/reports/citas-programadas` | Reporte 1: citas programadas, mascotas, dueños y veterinarios. | 200 |
| `GET /api/reports/sin-vacunas` | Reporte 2: mascotas activas sin vacunas y sus dueños. | 200 |
| `GET /api/reports/especies` | Reporte 3: totales y pesos por especie. | 200 |
| `GET /api/reports/razas-frecuentes` | Reporte 4: razas con más de cuatro mascotas activas. | 200 |
| `GET /api/veterinarians/:id/citas` | Citas programadas del veterinario; se usa desde el asistente Patitas. | 200, 400 |

---

## Manuales y diccionario de datos

La carpeta [`docs/manuals/`](./docs/manuals/) reúne la documentación técnica y de usuario, además del catálogo de datos de la base de datos. Consulta su [índice](./docs/manuals/README.md) para acceder a cada archivo.

---

## Flujo funcional y manejo de errores

El diagrama de flujo de usuario define la interacción desde el listado principal hacia creación, edición, búsqueda, eliminación y reportes, contemplando validación previa y captura de códigos de error propios de PostgreSQL en [`errorHandler.js`](./backend/src/middlewares/errorHandler.js):

![Flujo de usuario de VetCare](./docs/diagrams/flujo_usuario.png)

- **Restricciones `UNIQUE` (`23505`) y `CHECK` (`23514`):** validan unicidad de documentos/correos/SKU y reglas de dominio (sexo, estados de cita, peso mayor a cero, stock no negativo).
- **Integridad referencial (`23503`):** al intentar eliminar una mascota con citas o vacunas asociadas, PostgreSQL bloquea la operación mediante llave foránea para proteger el historial clínico.

---

## Entrega Avance 2 (8 dic)

| Requisito | Dónde está |
| :--- | :--- |
| CRUD de `vetcare.pets` con SQL a mano y parametrizado (`$1..$n`), sin ORM | [`pets.controller.js`](./backend/src/controllers/pets.controller.js) · rutas en [`api/pets.routes.js`](./backend/src/api/pets.routes.js): `GET /api/pets` (JOIN con dueño, raza y especie; `?q=` con `ILIKE $1`), `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` |
| Errores de la BD con mensajes claros | Validación antes de consultar (400), 404 si no existe, 409 al eliminar mascota con citas o vacunas; códigos de PostgreSQL en [`errorHandler.js`](./backend/src/middlewares/errorHandler.js) |
| Pantallas de ingreso, inicio, mascotas, formulario y reportes | [`frontend/`](./frontend/). El formulario obtiene dueños y razas desde la API. Ver [Capturas](#capturas) |
| CRUD documentado | [`sql/crud.sql`](./sql/crud.sql), con las consultas correspondientes al módulo de mascotas |
| Cuatro preguntas de negocio y reportes | [`sql/reportes.sql`](./sql/reportes.sql) y [`frontend/reportes.html`](./frontend/reportes.html) |

**Preguntas de los reportes**

1. *(JOIN de 4 tablas)* ¿Qué citas están programadas, de qué mascota, con qué veterinario y a qué teléfono se llama al dueño?
2. *(LEFT JOIN)* ¿Qué mascotas activas no tienen ninguna vacuna y quién es su dueño?
3. *(agregado + GROUP BY)* ¿Cuántas mascotas activas hay por especie y cuál es su peso promedio, mínimo y máximo?
4. *(GROUP BY + HAVING)* ¿Qué razas tienen más de 4 mascotas activas y cuál es su peso promedio?

**Retroalimentación del Avance 1:** repo reorganizado en `backend/`, `frontend/`, `database/ddl/`, `docs/` y `sql/`; carpeta `routes` renombrada a `api`; tareas en issues y tablero Kanban, con revisión de un compañero en cada PR.

**Entrega final (10 dic):** la documentación, el CRUD y los cuatro reportes están incluidos en el repositorio. La demostración del equipo y la sustentación de las consultas se realizan según el tablero del proyecto.

---

## Capturas

Capturas de la aplicación con datos de prueba.

**Listado de mascotas** (`frontend/index.html`): búsqueda por mascota, dueño, raza o especie, estado y acciones de edición y eliminación.

![Listado de mascotas](./docs/screenshots/mascotas.jpeg)

**Reportes** (`frontend/reportes.html`): acceso a los cuatro reportes SQL.

![Página de reportes](./docs/screenshots/reportes.jpeg)

**Formulario de nueva mascota** (`frontend/pages/form.html`): listas de dueños y razas cargadas desde la base, validaciones y vista previa.

![Formulario de nueva mascota](./docs/screenshots/nueva-mascota.jpeg)

**Error al eliminar una mascota con citas o vacunas** (la API responde `409` y la pantalla muestra el mensaje).

![Error al eliminar mascota](./docs/screenshots/eliminar-mascota.jpeg)

---

## Organización del equipo

- **Tablero Kanban:** https://github.com/users/SantiagoGarcia1810/projects/1
- **Tareas:** [issues del repositorio](https://github.com/fabianx-12/VetCare/issues), cada una con responsable, etiqueta y fecha meta.
- **Reglas para trabajar (y para la IA que use cada uno):** [`AGENTS.md`](./AGENTS.md)

Los 4 integrantes son **desarrolladores**: cada uno escribe SQL del backend, trabaja en pantallas y sustenta al menos un reporte.

| Integrante | Rol | Enfoque | Issues |
| :--- | :--- | :--- | :--- |
| Jose Alberto Amaya Lopez | Desarrollador | Backend de lectura (`GET /:id`, búsqueda) y reportes 1 (JOIN 3+ tablas) y 2 (LEFT JOIN) | #1, #6, #11, #13, #14 |
| Fabian Sneider Caceres Rincon | Desarrollador | Backend de escritura (`POST`, `PUT`, `DELETE`), validaciones del servidor, `sql/crud.sql`, README y revisión de PRs | #2, #7, #8, #12, #14, #15 |
| Luis Santiago García Contreras | Desarrollador | Pantalla de listado, reporte 3 (función + GROUP BY) y página de reportes | #4, #6, #9, #11, #13, #14 |
| Janier Giancarlo Gómez Pabón | Desarrollador | Catálogos de clientes y razas, formulario conectado a la API, validaciones del navegador y reporte 4 (GROUP BY + HAVING) | #3, #5, #6, #10, #12, #13, #14 |

Todos: #16, ensayo de la demo (cada uno explica su SQL).

**Fechas:** 3 dic (GET /:id, POST, maquetas, borrador de reportes) · 6 dic (PUT, DELETE, pantallas conectadas) · **8 dic Avance 2** · 9 dic (búsqueda, validaciones, reportes, `sql/`, README) · **10 dic entrega final** (#16, demo en la que todos explican su SQL).

**Flujo:** issue a *En curso* → rama `feature/...` → PR con `Closes #N` → *En revisión* → revisión de un compañero → merge → *Hecho*.

---

## Integrantes

- **Jose Alberto Amaya Lopez**
- **Luis Santiago García Contreras**
- **Janier Giancarlo Gómez Pabón**
- **Fabian Sneider Caceres Rincon**
