# VetCare

> Sistema de gestión integral para clínica veterinaria: API REST en Node.js + Express sobre PostgreSQL 16+ (Neon) con diseño relacional normalizado, control de acceso por mínimo privilegio y SQL escrito a mano.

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
- [Flujo funcional y manejo de errores](#flujo-funcional-y-manejo-de-errores)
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

El repositorio contiene la **base de datos relacional completa** (16 tablas, roles, permisos y datos semilla) junto con la **implementación inicial del backend para el Grupo 1 (tabla `pets`)**:

| Componente | Estado | Detalle |
| :--- | :--- | :--- |
| Scripts DDL, roles, permisos y seed | Implementado | 4 scripts SQL en [`scripts/ddl/`](./scripts/ddl/) para PostgreSQL 16+ (Neon) |
| Modelos y diagramas de diseño | Implementado | Arquitectura, modelo ER y flujo de usuario en [`models/`](./models/) |
| Conexión a PostgreSQL (`pg.Pool`) | Implementado | [`db/pool.js`](./db/pool.js) con carga de variables desde `.env` |
| Servidor Express y consulta de mascotas | Implementado | [`server.js`](./server.js) y `GET /api/pets` en [`routes/pets.js`](./routes/pets.js) |
| CRUD completo, frontend y reportes | Proyectado | Documentado en los diagramas de [`models/`](./models/) para las siguientes iteraciones |

---

## Stack tecnológico

| Capa | Tecnología | Versión / Notas |
| :--- | :--- | :--- |
| **Entorno / Backend** | Node.js + Express | `express@^5.3.0` |
| **Acceso a datos** | `node-postgres` (`pg`) | `pg@^8.23.1` — consultas SQL escritas a mano (sin ORM) |
| **Configuración** | `dotenv` | `dotenv@^18.0.10` |
| **Base de datos** | PostgreSQL 16+ (Neon) | Esquema dedicado `vetcare`, conexión SSL (`sslmode=verify-full`) |

---

## Arquitectura del sistema

La aplicación sigue una arquitectura cliente-servidor desacoplada en tres capas (Frontend en navegador, API REST en Node.js + Express y PostgreSQL en la nube con Neon):

![Arquitectura de VetCare](./models/arquitectura.png)

### Principios de diseño

1. **Sin ORM ni concatenación de strings:** las consultas SQL se escriben manualmente y se parametrizan (`$1`, `$2`, ...) a través del pool de conexiones `pg`.
2. **Separación de credenciales:** la cadena de conexión se define exclusivamente en `.env` (excluido del repositorio mediante `.gitignore`), utilizando [`.env.example`](./.env.example) como plantilla.
3. **Separación por capas:** [`routes/`](./routes/) define los enrutadores `/api/...`, [`db/`](./db/) administra el pool de conexiones y, conforme crezca la API, la validación y lógica de respuesta se organiza en `controllers/`.

---

## Modelo de datos

Toda la estructura reside dentro del esquema **`vetcare`** en la base de datos **`vetcare`** (nada se crea en `public`). El esquema cuenta con **16 tablas** agrupadas en **4 módulos**:

![Modelo Entidad-Relación de VetCare](./models/modelo_er.png)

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

> **Nota sobre los datos semilla ([`02_seed.sql`](./scripts/ddl/02_seed.sql)):** los datos ficticios (fecha de referencia `23/11/2026`) incluyen intencionalmente clientes sin mascotas, mascotas sin citas ni vacunas registradas, productos sin ventas y citas tanto programadas como canceladas para validar consultas con `LEFT JOIN` y filtros de estado.

---

## Seguridad y roles en base de datos

El acceso a PostgreSQL aplica el **principio de mínimo privilegio** mediante dos roles configurados en [`00_database_roles.sql`](./scripts/ddl/00_database_roles.sql) y [`03_permissions.sql`](./scripts/ddl/03_permissions.sql):

| Rol | Propósito | Alcance y permisos |
| :--- | :--- | :--- |
| **`vetcare_admin`** | Administración / DBA | Dueño de la base de datos `vetcare` y del esquema `vetcare`. Ejecuta DDL, carga datos iniciales y otorga privilegios. **Nunca lo usa la aplicación.** |
| **`vetcare_app`** | Backend (API REST) | Tiene `search_path = vetcare`, permiso `CONNECT` sobre `vetcare`, `USAGE` sobre el esquema `vetcare` y únicamente `SELECT, INSERT, UPDATE, DELETE` sobre las tablas (además de `USAGE, SELECT` en secuencias y privilegios por defecto). **No puede crear, alterar, truncar ni eliminar tablas.** |

Adicionalmente, el script [`01_schema.sql`](./scripts/ddl/01_schema.sql) revoca el permiso `CREATE ON SCHEMA public` para `PUBLIC`, evitando la creación accidental de objetos fuera del esquema `vetcare`.

---

## Estructura del proyecto

```text
VetCare/
├── db/
│   └── pool.js                      # Pool de conexiones PostgreSQL (lee DATABASE_URL de .env)
├── models/
│   ├── arquitectura.png             # Diagrama de arquitectura (también disponible en .svg)
│   ├── arquitectura.svg
│   ├── flujo_usuario.png            # Flujo de navegación, validaciones y errores (también en .svg)
│   ├── flujo_usuario.svg
│   ├── modelo_er.png                # Diagrama Entidad-Relación de las 16 tablas (también en .svg)
│   └── modelo_er.svg
├── routes/
│   └── pets.js                      # Endpoint GET /api/pets
├── scripts/
│   └── ddl/
│       ├── 00_database_roles.sql    # Creación de roles (vetcare_admin, vetcare_app) y BD vetcare
│       ├── 01_schema.sql            # Creación del esquema vetcare y sus 16 tablas
│       ├── 02_seed.sql              # Inserción de datos iniciales de prueba
│       └── 03_permissions.sql       # Asignación de permisos mínimos a vetcare_app y verificación
├── .env.example                     # Plantilla de conexión para vetcare_app
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js                        # Punto de entrada de la aplicación Express
```

---

## Instalación y puesta en marcha

### Prerrequisitos

- **Node.js** (v18 o superior recomendado; compatible con Express 5) y **npm**.
- Una instancia de **PostgreSQL 16+** (por ejemplo, **Neon**) y un cliente SQL como `psql` o el SQL Editor de Neon.

### 1. Clonar el repositorio e instalar dependencias

```bash
git clone <URL_DEL_REPOSITORIO>
cd VetCare
npm install
```

### 2. Provisionar la base de datos

Ejecuta los scripts de [`scripts/ddl/`](./scripts/ddl/) en el **orden estricto** indicado a continuación:

> **Advertencia:** antes de ejecutar `00_database_roles.sql`, actualiza las contraseñas de `vetcare_admin` y `vetcare_app` dentro del archivo (Neon exige mínimo 12 caracteres con mayúsculas, minúsculas, números y símbolos). Ten en cuenta que los scripts `00` y `01` eliminan y recrean la base/esquema si ya existen.

1. **Roles y base de datos** (conectado a la base por defecto, p. ej. `neondb`, con el rol dueño del proyecto como `neondb_owner`):

   ```bash
   psql "<URL_CONEXION_NEONDB_OWNER>" -f scripts/ddl/00_database_roles.sql
   ```

2. **Esquema y tablas** (conectado ya a la base de datos `vetcare`):

   ```bash
   psql "<URL_CONEXION_BD_VETCARE>" -f scripts/ddl/01_schema.sql
   ```

3. **Datos iniciales**:

   ```bash
   psql "<URL_CONEXION_BD_VETCARE>" -f scripts/ddl/02_seed.sql
   ```

4. **Permisos de aplicación y verificación**:

   ```bash
   psql "<URL_CONEXION_BD_VETCARE>" -f scripts/ddl/03_permissions.sql
   ```

   Al finalizar, el script `03_permissions.sql` consulta `information_schema.role_table_grants` para confirmar que `vetcare_app` cuenta únicamente con `DELETE, INSERT, SELECT, UPDATE` sobre las 16 tablas.

### 3. Configurar variables de entorno

Copia [`.env.example`](./.env.example) a `.env` y completa la cadena de conexión usando el usuario **`vetcare_app`** (nunca `vetcare_admin`):

```bash
cp .env.example .env
```

Contenido de `.env`:

```env
DATABASE_URL=postgresql://vetcare_app:TU_CLAVE@TU_HOST/vetcare?sslmode=verify-full
# Opcional (por defecto 3000 en server.js)
# PORT=3000
```

### 4. Iniciar el servidor

```bash
npm start
```

El servidor quedará escuchando en `http://localhost:3000` (o en el puerto definido en `PORT`):

```text
Servidor en http://localhost:3000/api/pets
```

---

## Documentación de la API

**URL base local:** `http://localhost:3000`

### Endpoints implementados

#### `GET /api/pets`

Retorna el listado completo de mascotas registradas, ordenadas por `p.id`, enriquecido mediante `JOIN` con el nombre completo de su dueño, su raza y su especie.

**Consulta SQL ejecutada:**

```sql
SELECT p.id,
       p.name AS mascota,
       c.first_name || ' ' || c.last_name AS dueno,
       b.name AS raza,
       s.name AS especie
FROM vetcare.pets p
JOIN vetcare.clients c ON c.id = p.client_id
JOIN vetcare.breeds  b ON b.id = p.breed_id
JOIN vetcare.species s ON s.id = b.species_id
ORDER BY p.id
```

**Ejemplo de petición:**

```bash
curl http://localhost:3000/api/pets
```

**Respuesta exitosa (`200 OK`):**

```json
[
  {
    "id": 1,
    "mascota": "Luna",
    "dueno": "Sofía Rodríguez Salazar",
    "raza": "Persa",
    "especie": "Gato"
  }
]
```

**Respuesta de error (`500 Internal Server Error`):**

```json
{
  "error": "No se pudo consultar las mascotas"
}
```

### Endpoints proyectados en el diseño

De acuerdo con el flujo de usuario en [`models/flujo_usuario.png`](./models/flujo_usuario.png), las siguientes rutas forman parte de la especificación para completar el módulo y sus reportes:

- `GET /api/pets?q=...` — búsqueda/filtrado por nombre (`WHERE p.name ILIKE $1`)
- `GET /api/pets/:id` — detalle de una mascota para edición
- `POST /api/pets` — registro de nueva mascota (`INSERT ... VALUES ($1, $2, ...)`)
- `PUT /api/pets/:id` — actualización de mascota (`UPDATE ... SET ... WHERE id = $n`)
- `DELETE /api/pets/:id` — eliminación con control de integridad referencial
- `GET /api/clients`, `GET /api/breeds` — catálogos para listas desplegables en formularios
- `GET /api/reports/...` — reportes agregados (`JOIN + GROUP BY`)

---

## Flujo funcional y manejo de errores

El diagrama de flujo de usuario define la interacción desde el listado principal hacia creación, edición, búsqueda, eliminación y reportes, contemplando validación previa y captura de códigos de error propios de PostgreSQL:

![Flujo de usuario de VetCare](./models/flujo_usuario.png)

- **Restricciones `UNIQUE` y `CHECK`:** validan en base de datos la unicidad de documentos/correos/SKU y reglas de dominio (sexo, estados de cita, peso mayor a cero, stock no negativo).
- **Integridad referencial (`23503`):** al intentar eliminar una mascota con citas o vacunas asociadas, PostgreSQL bloquea la operación mediante llave foránea para proteger el historial clínico.

---

## Organización del equipo

- **Tablero Kanban:** https://github.com/users/SantiagoGarcia1810/projects/1
- **Tareas:** [issues del repositorio](https://github.com/fabianx-12/VetCare/issues), cada una con responsable, etiqueta y fecha meta.
- **Reglas para trabajar (y para la IA que use cada uno):** [`AGENTS.md`](./AGENTS.md)

| Integrante | Rol | Issues |
| :--- | :--- | :--- |
| Jose Alberto Amaya Lopez | Backend de lectura (`GET /:id`, búsqueda) y reportes 1 y 2 | #1, #6, #11, #13, #14 |
| Fabian Sneider Caceres Rincon | Backend de escritura (`POST`, `PUT`, `DELETE`), validaciones, `sql/crud.sql` y revisión de PRs | #2, #7, #8, #12, #14 |
| Luis Santiago García Contreras | Pantalla de listado, página de reportes y reportes 3 y 4 | #4, #6, #9, #11, #13, #14 |
| Janier Giancarlo Gómez Pabón | Formulario, catálogos de clientes y razas, README y guion de la demo | #3, #5, #10, #12, #15 |

**Fechas:** 3 dic (GET /:id, POST, maquetas, borrador de reportes) · 6 dic (PUT, DELETE, pantallas conectadas) · **8 dic Avance 2** · 9 dic (búsqueda, validaciones, reportes, `sql/`, README) · **10 dic entrega final** (#16, demo en la que todos explican su SQL).

**Flujo:** issue a *En curso* → rama `feature/...` → PR con `Closes #N` → *En revisión* → revisión de un compañero → merge → *Hecho*.

---

## Integrantes

- **Jose Alberto Amaya Lopez**
- **Luis Santiago García Contreras**
- **Janier Giancarlo Gómez Pabón**
- **Fabian Sneider Caceres Rincon**
