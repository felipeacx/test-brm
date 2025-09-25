# API (Node.js + Express + Sequelize)

API REST para manejo de inventario, compras y usuarios con roles Administrador y Cliente.

Stack:

- Node.js
- Express
- Sequelize ORM
- PostgreSQL
- JWT para autenticación
- Winston para logs
- apidoc para documentación

Requisitos mínimos:

- Node 18+
- PostgreSQL en ejecución

Setup:

1. Clonar el repositorio y situarse en la carpeta del proyecto.
2. Crear archivo `.env` (ver `.env.example`) y configurar las variables.
3. Instalar dependencias:

```cmd
npm install
```

-- Crear base de datos en PostgreSQL:

```sql
CREATE DATABASE inventory_db;
```

Ejecutar migraciones para crear tablas:

```cmd
npm run migrate
```

Ejecutar seeders para poblar la base de datos con datos iniciales (opcional):

```cmd
npm run seed
```

Ejecutar el servidor en modo desarrollo:

```cmd
npm run dev
```

Endpoints principales:

- POST /api/auth/register -> registrar usuario
- POST /api/auth/login -> login (retorna token)
- /api/admin/products -> CRUD productos (requiere role=ADMIN)
- /api/client/purchases -> crear compra (requiere role=CLIENT)
- /api/client/invoices/:id -> ver factura
- /api/client/history -> historial de compras
- /api/admin/purchases -> ver compras (admin)

Documentación:
Generar docs con apidoc:

```cmd
npm run docs
```
