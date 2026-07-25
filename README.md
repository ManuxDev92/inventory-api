# Inventory API

REST API for inventory and order management, built with **TypeScript**, **Express**, and **PostgreSQL** following a layered architecture with dependency inversion.

> Reference project focused on engineering practices: strict typing, testing, containerization, and CI.

![CI](https://github.com/ManuxDev92/inventory-api/actions/workflows/ci.yml/badge.svg)

## Why this project

Most portfolio APIs are a single `index.js` with routes calling the database directly. This one is built the way a production service should be:

- **Business logic isolated from the framework** — services never import Express, so they're testable without HTTP.
- **Dependency inversion** — services depend on a `ProductRepository` interface, not on Prisma. Swapping the data layer means changing one line.
- **Fail fast** — environment variables are validated with Zod at boot. Missing config crashes at startup, not at 3 AM.
- **Atomic stock operations** — stock adjustments use database-level `increment` to avoid race conditions.

## Architecture

```mermaid
graph LR
    A[HTTP Request] --> B[Routes]
    B --> C[Validation<br/>Zod]
    C --> D[Controller]
    D --> E[Service<br/>business logic]
    E --> F[Repository<br/>interface]
    F --> G[(PostgreSQL<br/>Prisma)]
    E -.throws.-> H[Error middleware]
    H -.->|HTTP status| A
```

| Layer | Responsibility | Knows about HTTP? |
|---|---|---|
| Routes | Wiring and dependency injection | Yes |
| Controller | Translate HTTP ↔ domain | Yes |
| Service | Business rules | **No** |
| Repository | Persistence | No |

## Stack

TypeScript (strict) · Express · PostgreSQL · Prisma · Zod · Jest · Supertest · Pino · Docker · GitHub Actions

## Quick start

```bash
# With Docker (recommended) — one command, no manual steps
docker compose up --build
# API      → http://localhost:3000
# Adminer  → http://localhost:8080

# Local development
npm install
cp .env.example .env
docker compose up db -d
npx prisma migrate dev
npm run dev
```

## Testing

```bash
npm test           # run all tests
npm run test:cov   # with coverage report
npm run test:watch # watch mode
```

Tests use an **in-memory repository** implementing the same interface as the Prisma one, so unit and integration tests run in milliseconds without a database.

Current coverage: **84%** — 20 tests covering business rules, validation, and error handling.

## API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/v1/products` | List products (`?limit=20&offset=0`) |
| `GET` | `/api/v1/products/:id` | Get one product |
| `POST` | `/api/v1/products` | Create product |
| `PATCH` | `/api/v1/products/:id` | Update product |
| `DELETE` | `/api/v1/products/:id` | Delete product |
| `POST` | `/api/v1/products/:id/stock` | Adjust stock (`{ "delta": -5 }`) |

### Error format

Every error returns the same shape, with a machine-readable code:

```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Stock insuficiente para MOUSE-001: se solicitaron 100, disponibles 25",
    "details": { "sku": "MOUSE-001", "requested": 100, "available": 25 }
  }
}
```

| Code | HTTP | When |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Invalid input payload |
| `NOT_FOUND` | 404 | Resource does not exist |
| `CONFLICT` | 409 | Duplicate SKU |
| `INSUFFICIENT_STOCK` | 409 | Stock would go negative |

## Technical decisions

**Why an interface for the repository?** So services can be tested without a database and the persistence layer can be replaced without touching business logic.

**Why validate env vars at boot?** A missing variable should crash the app immediately, not cause a confusing runtime error hours later.

**Why `increment` instead of read-then-write for stock?** Reading the value and writing it back opens a race condition window under concurrency. `increment` is atomic at the database level.

**Why multi-stage Docker build?** The final image ships only `dist/` and production dependencies — smaller image, smaller attack surface, and it runs as a non-root user.

## Roadmap

- [ ] Orders endpoint with transactional stock deduction
- [ ] Integration tests against real PostgreSQL (Testcontainers)
- [ ] OpenAPI/Swagger docs at `/docs`
- [ ] Deploy to Render with managed PostgreSQL

## License

MIT
