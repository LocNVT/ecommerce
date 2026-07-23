# ECommerce

A full-stack e-commerce app: a .NET backend API and an Angular storefront/admin SPA.

## Stack

- **Backend** (`src/`): .NET 9, ASP.NET Core Web API, EF Core + SQL Server, MediatR (CQRS), FluentValidation, JWT auth, Serilog.
- **Frontend** (`ecommerce-frontend/`): Angular 19 (standalone components, signals), Angular Material, Transloco (English/Vietnamese i18n).

## Features

- Product catalog with categories, brands, search, filtering, and featured/new-arrival sections
- Cart, checkout, and order placement with inventory tracking
- Order status workflow (Pending → Confirmed → Processing → Shipped → Delivered, or Cancelled) with automatic restock on cancellation, plus customer self-cancellation for pending orders
- JWT authentication with Customer/Admin roles; an admin dashboard for managing products, categories, brands, orders, and users
- English/Vietnamese localization with live USD → VND currency conversion

## Prerequisites

- .NET 9 SDK
- Node.js + npm
- SQL Server (local instance), running before you start the backend

## Getting started

```bash
# 1. Start SQL Server, then run the backend (applies migrations + seeds data on first run)
cd src/ECommerce.API
dotnet run --launch-profile http
# → http://localhost:5153  (Swagger UI at /swagger)

# 2. In another terminal, run the frontend
cd ecommerce-frontend
npm install
npm start -- --port 4201
# → http://localhost:4201
```

Seeded admin login: `admin@ecommerce.com` / `Admin@123`.

If you change either port, update the frontend's `apiUrl` (`ecommerce-frontend/src/environments/environment.ts`) and the backend's CORS policy (`src/ECommerce.API/Program.cs`) to match.

## Project structure

```
src/
  ECommerce.Domain          # entities, enums, domain policies — no dependencies
  ECommerce.Application     # CQRS commands/queries, validation, DTOs
  ECommerce.Infrastructure  # JWT, password hashing, current-user access
  ECommerce.Persistence     # EF Core DbContext, repositories, migrations
  ECommerce.API             # controllers, composition root, Swagger
ecommerce-frontend/
  src/app/core              # services, guards, interceptors, models
  src/app/shared            # reusable components/pipes
  src/app/features          # one folder per routed screen (incl. features/admin)
docs/superpowers/specs/     # design specs for past features
```

## More detail

- [AGENTS.md](AGENTS.md) — how the backend and frontend fit together
- [src/CLAUDE.md](src/CLAUDE.md) — backend commands and architecture
- [ecommerce-frontend/CLAUDE.md](ecommerce-frontend/CLAUDE.md) — frontend commands and conventions
