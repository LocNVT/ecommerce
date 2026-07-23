# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start -- --port 4201   # dev server; port 4200 is taken by another local project on this machine
npm run build               # production build to dist/ecommerce-frontend
npm run watch                # dev-mode build, watches for changes
npm test                     # Karma/Jasmine unit tests
ng test --include='**/foo.component.spec.ts'   # run a single spec file
```

The API base URL is set per-environment in `src/environments/environment.ts` / `environment.prod.ts` (`apiUrl`) — currently `http://localhost:5153/api` for local dev. CORS on the backend is locked to specific origins in its `Program.cs`, so a new dev port needs to be added there too.

## Architecture

Angular 19, all standalone components (no NgModules), routes lazy-loaded via `loadComponent` in `app.routes.ts`. Path convention: `core/` = app-wide singletons, `shared/` = reusable presentational pieces, `features/` = one folder per routed screen (mirrors the route tree, including `features/admin/*` for the admin area).

**State**: services hold state in Angular signals (e.g. `AuthService.currentUser`/`isAuthenticated`, `CartService.cartCount`, `LanguageService.current`, `CurrencyService.usdToVnd`) rather than RxJS `BehaviorSubject`s or NgRx — components read them directly in templates (`service.signal()`). HTTP calls still return `Observable`s from `HttpClient` as usual.

**Auth**: JWT stored/read via `AuthService`; `authInterceptor` (`core/interceptors/auth.interceptor.ts`) attaches the bearer token to every request and, on a 401, transparently calls `refreshToken()` and retries the original request once before forcing logout + redirect to `/auth/login`. Route access is gated by three functional guards in `core/guards/auth.guard.ts`: `authGuard` (must be logged in), `adminGuard` (must be an Admin), `guestGuard` (must be logged out, used on the auth pages).

**API calls**: one service per resource in `core/services/` (`product.service.ts`, `order.service.ts`, etc.), each a thin wrapper returning `Observable<ApiResponse<T>>` / `Observable<ApiResponse<PagedResult<T>>>` — these two generic envelopes (`core/models/api-response.model.ts`) mirror the backend's response shape exactly; don't invent a different response contract when adding an endpoint call.

**Order status**: `core/models/order.model.ts` mirrors the backend's `OrderStatusPolicy` state machine as `ORDER_STATUS_TRANSITIONS` (with `allowedNextStatuses()`), used to render only the legal next actions in the admin orders screen and the customer cancel button. The backend is still the source of truth and independently rejects illegal transitions — this frontend copy exists purely to avoid showing dead-end buttons; if the backend's transition rules change, update both.

**Design tokens**: global CSS custom properties (`--accent`, `--surface`, `--radius`, `--shadow-sm`, etc.) defined in `src/styles.scss`, alongside a retinted Angular Material (M2) theme. Component styles should reference these tokens rather than hardcoding colors/spacing.

**i18n**: Transloco (`@jsverse/transloco`), configured in `app.config.ts`, translation JSON in `public/i18n/{en,vi}.json`. Default language is Vietnamese; `LanguageService` persists the user's choice to `localStorage` and drives `<html lang>`. Every user-facing string in a template should go through the `transloco` pipe/directive against a key in both JSON files, not be hardcoded.

**Currency**: prices are stored and transmitted as USD everywhere (matches the backend). Display goes through the `appCurrency` pipe (`shared/pipes/app-currency.pipe.ts`), which renders USD as-is in English and converts to VND (via `CurrencyService`'s live exchange rate, with an offline fallback) in Vietnamese. Never format a money value with the built-in `currency` pipe directly — use `appCurrency` so both locales stay correct.
