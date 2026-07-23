# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project shape

A two-part e-commerce app in one repo, developed and run together but with no shared code between them:

- **`src/`** — .NET 9 backend (Clean Architecture: `ECommerce.Domain`, `.Application`, `.Infrastructure`, `.Persistence`, `.API`), SQL Server via EF Core. See [src/CLAUDE.md](src/CLAUDE.md) for build/run/migration commands and the CQRS/MediatR architecture.
- **`ecommerce-frontend/`** — Angular 19 SPA (standalone components, signals, Angular Material). See [ecommerce-frontend/CLAUDE.md](ecommerce-frontend/CLAUDE.md) for dev/build/test commands and frontend conventions.

Read the relevant `CLAUDE.md` before making non-trivial changes in that half of the repo — this file only covers what spans both.

## Running the whole app locally

Both halves must be running at once for the frontend to work, plus SQL Server:

1. Start SQL Server (`MSSQLSERVER` service) — not configured to auto-start on this machine, needs an elevated `Start-Service MSSQLSERVER`.
2. Backend: `cd src/ECommerce.API && dotnet run --launch-profile http` → `http://localhost:5153` (applies EF migrations and seeds data on first run).
3. Frontend: `cd ecommerce-frontend && npm start -- --port 4201` → `http://localhost:4201`.

Seeded admin login: `admin@ecommerce.com` / `Admin@123`.

## Where the two sides meet

- **API contract**: frontend's `apiUrl` (`ecommerce-frontend/src/environments/environment.ts`) must point at the backend's actual port/scheme; the backend's CORS policy (`src/ECommerce.API/Program.cs`) must explicitly allow whatever origin the frontend dev server runs on. Both need updating together if either port changes.
- **Response envelope**: every backend endpoint returns `ApiResponse<T>` (`success`/`message`/`data`/`errors`) or the paginated `PagedResult<T>` variant; the frontend's `core/models/api-response.model.ts` types mirror this exactly. New endpoints on one side should keep this shape on the other.
- **Order status**: the backend's `OrderStatusPolicy` (`src/ECommerce.Domain/Policies/OrderStatusPolicy.cs`) is the single source of truth for legal order-status transitions; the frontend keeps a mirrored copy (`ORDER_STATUS_TRANSITIONS` in `ecommerce-frontend/src/app/core/models/order.model.ts`) purely to avoid rendering dead-end UI actions. If the state machine changes, update both.
- **Currency**: the backend stores and transmits all prices as USD. The frontend converts to VND for display only when the active language is Vietnamese (`CurrencyService` + `appCurrency` pipe) — this is presentation-only and never round-trips to the API.

## Design/process history

Non-trivial features in this repo go through a brainstorm → written design spec → implementation flow; past specs are kept under `docs/superpowers/specs/` and are worth checking before redesigning something that was already deliberately decided (e.g. the UI re-skin's color choices, the i18n approach, the order-cancellation rules).
