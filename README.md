# bildyapp

Practica final Web II. API REST para clientes, proyectos y albaranes.

## Levantar en local

```
npm install
cp .env.example .env
npm run dev
```

Necesita node 22 y mongo (local o Atlas).

## Con docker

```
docker compose up --build
```

Levanta la API en `localhost:3000` y un mongo aparte.

## Tests

```
npm test
npm run test:coverage
```

Usa `mongodb-memory-server`, no necesita mongo levantado.

## Endpoints

- `/api/user/*` — registro, login, perfil, empresa, logo, invitar.
- `/api/client` — CRUD de clientes con paginacion, filtro por nombre, archivado y restore.
- `/api/project` — CRUD de proyectos con paginacion, filtros (`client`, `name`, `active`), archivado y restore.
- `/api/deliverynote` — albaranes (horas o materiales), firma, descarga PDF.
- `/api/health` — estado del servicio + db.
- `/api-docs` — Swagger UI.

Ejemplos de peticiones en `requests.http`.

## Sockets

Socket.IO en el mismo puerto. Hay que conectarse con `auth.token` (el JWT). Eventos:
`client:new`, `project:new`, `deliverynote:new`, `deliverynote:signed`. Estan limitados a la
empresa del usuario (room).
