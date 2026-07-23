# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Run from `src/` (or pass `--project`/`--startup-project` explicitly from the repo root).

```powershell
# Runtime note: projects target net9.0 but only the net10 SDK is installed on this machine.
$env:DOTNET_ROLL_FORWARD = "LatestMajor"

# Build
dotnet build

# Run the API (applies pending EF migrations and seeds data on startup)
cd ECommerce.API
dotnet run --launch-profile http      # http://localhost:5153, swagger at /swagger
dotnet run --launch-profile https     # https://localhost:7280

# EF Core migrations (run from src/, needs the Design package already wired into ECommerce.API.csproj)
dotnet ef migrations add <Name> --project ECommerce.Persistence --startup-project ECommerce.API
dotnet ef database update --project ECommerce.Persistence --startup-project ECommerce.API
```

There are no test projects in this solution.

SQL Server (`MSSQLSERVER` service) must be running — connection string is in `ECommerce.API/appsettings.json` (`Server=localhost;Database=ECommerceDb`). Seeded admin login: `admin@ecommerce.com` / `Admin@123`.

## Architecture

Clean Architecture / CQRS, five projects wired in strict dependency order: `Domain` ← `Application` ← `Infrastructure`/`Persistence` ← `API`. Domain has zero dependencies; Application depends only on Domain; Infrastructure and Persistence each implement Application/Domain interfaces; API composes everything in `Program.cs` via each layer's `AddXxx(...)` extension method (`AddApplication`, `AddInfrastructure`, `AddPersistence`).

**Request flow**: `Controller` → `Mediator.Send(command/query)` → MediatR pipeline (`ValidationBehavior` runs any registered FluentValidation validator for that request before the handler) → `Handler` → `IRepository<T>` / `AppDbContext`. Controllers never touch EF Core or business logic directly — they only translate HTTP into a MediatR request and wrap the result via `BaseController.OkResponse`/`CreatedResponse`, which envelope everything in `ApiResponse<T>` (`success`, `message`, `data`, `errors`). List endpoints return `PagedResult<T>`.

**Feature organization**: `ECommerce.Application/Features/<Area>/{Commands,Queries}/` — each file is a single vertical slice containing the MediatR request record, its DTO record(s), and its handler together (e.g. `GetProductsQuery.cs` holds the query, `ProductListDto`, and `GetProductsQueryHandler`). There is no separate mapping layer or repository-per-feature — handlers query `IRepository<T>.Query()` (an `IQueryable<T>`) directly with `.Include(...)` and project straight to DTO records. AutoMapper is referenced in the project file but not actually used anywhere; don't reach for it, follow the manual-projection pattern instead.

**Data access**: `IRepository<T>` (generic CRUD + `Query()` for LINQ composition) and `IUnitOfWork` (`SaveChangesAsync`, transactions) are the only abstractions handlers depend on — no per-entity repositories. Implementations live in `ECommerce.Persistence/Repositories`. EF configurations are in `ECommerce.Persistence/Configurations` (one `IEntityTypeConfiguration<T>` per entity) rather than data annotations on the entities.

**Errors**: handlers/domain code throw typed exceptions from `ECommerce.Application.Common.Exceptions` (`NotFoundException`, `ConflictException`, `ValidationException`, `UnauthorizedException`, `ForbiddenException`, or plain `AppException` with a custom status code). `ECommerce.API/Middleware/ExceptionMiddleware.cs` is the single place that maps these to HTTP status codes and the `ApiResponse` error envelope — don't catch/handle these exceptions in controllers.

**Auth**: JWT bearer, issued by `ECommerce.Infrastructure/Services/JwtService.cs`. `ICurrentUserService` (`Infrastructure/Services/CurrentUserService.cs`) exposes the current request's `UserId`/`IsAdmin`/`IsAuthenticated` from claims — inject it into handlers/controllers instead of reading `HttpContext.User` directly. Two roles only: `UserRole.Customer` / `UserRole.Admin` (`[Authorize(Roles = "Admin")]` gates admin-only endpoints). CORS is locked to explicit dev origins in `Program.cs` — add new frontend ports there.

**Order state machine**: `ECommerce.Domain/Policies/OrderStatusPolicy.cs` is the single source of truth for legal `OrderStatus` transitions (`Pending → Confirmed/Cancelled → Processing → Shipped → Delivered → Refunded`). Anything that changes an order's status must go through `OrderStatusPolicy.CanTransition` and, when cancelling, `ECommerce.Application/Common/Services/OrderRestockService.cs` (restores `Inventory.Quantity`, since `PlaceOrderCommand` decrements it at order time). Don't set `order.Status` directly outside these paths.

**Logging**: Serilog, configured in `Program.cs` from `appsettings.json`, writes to console and rolling files under `ECommerce.API/logs/`.
