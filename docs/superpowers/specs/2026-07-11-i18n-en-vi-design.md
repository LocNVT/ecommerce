# Localization — English & Vietnamese

**Date:** 2026-07-11
**Scope:** Frontend (`ecommerce-frontend`) only. No backend/API/schema changes. Prices remain stored in USD.

## Goal

Make the storefront fully bilingual (English + Vietnamese) with a runtime language switch — no rebuild, no URL change. Vietnamese is the default on first visit. Currency displays in USD for English and VND for Vietnamese.

## Approach

Runtime i18n with **Transloco** (`@jsverse/transloco`). Rejected alternatives:
- `@angular/localize` (build-time) — one build per locale, can't switch live. Wrong fit for a toggle.
- `ngx-translate` — equivalent runtime model, older API. Transloco is the more modern, well-maintained choice.

## Components

### 1. Transloco setup
- Add `@jsverse/transloco`.
- Configure in `app.config.ts`: `availableLangs: ['en','vi']`, `defaultLang: 'vi'`, `reRenderOnLangChange: true`, HTTP loader reading `/i18n/{lang}.json`.
- Provide `HttpClient` (already provided) for the loader.

### 2. Translation files
- `public/i18n/en.json`, `public/i18n/vi.json`.
- Keys nested by feature: `nav`, `home`, `product`, `products`, `cart`, `checkout`, `auth`, `orders`, `orderStatus`, `admin`, `common`, `footer`.

### 3. Language switcher
- Small standalone component in the navbar: EN | VI toggle.
- On select: set Transloco active lang, persist to `localStorage` (key `lang`), update active locale for date/currency.
- On startup: read `localStorage.lang`; if absent, default `vi`.

### 4. Currency (USD stored, USD/VND displayed)
- `CurrencyService`:
  - Fetches USD→VND rate from `https://open.er-api.com/v6/latest/USD` (free, no key, CORS-enabled, includes VND).
  - Caches rate in memory + `localStorage` (with timestamp; refresh if older than 1 day).
  - Falls back to a constant `FALLBACK_USD_VND = 25000` if the request fails or is offline, so prices always render.
- `appCurrency` pipe (replaces `| currency`):
  - `en` → format USD: `$1,199.99` (2 decimals).
  - `vi` → convert `amount * rate`, format VND: `29.999.750 ₫` (no decimals, `.` thousands separator, symbol after number).
  - Reacts to language change (re-renders on switch).

### 5. String externalization
- Replace hardcoded English strings in all 22 components with `{{ 'key' | transloco }}` (or `*transloco` block where many keys appear).
- Includes the Admin area.
- `OrderStatusLabels` map → resolved through `orderStatus.*` keys instead of hardcoded English.

### 6. Dates
- `registerLocaleData(localeVi)`; DatePipe uses the active locale so dates localize (e.g. `July 10, 2026` ↔ `10 tháng 7, 2026`).

## Data flow

Language switch → Transloco active lang changes + `localStorage` updated → `reRenderOnLangChange` re-renders all `transloco` bindings → `appCurrency` and DatePipe read the new active lang and reformat. Rate is fetched once (cached); currency conversion is synchronous against the cached rate.

## Files touched

- `package.json` — add `@jsverse/transloco`
- `src/app/app.config.ts` — Transloco providers, locale registration
- `src/main.ts` — (if needed) locale bootstrap
- `public/i18n/en.json`, `public/i18n/vi.json` — new
- `src/app/shared/components/language-switcher/language-switcher.component.ts` — new
- `src/app/core/services/currency.service.ts` — new
- `src/app/shared/pipes/app-currency.pipe.ts` — new
- `src/app/shared/components/navbar/navbar.component.ts` — mount switcher
- All 22 feature/shared components — externalize template strings
- `src/app/core/models/order.model.ts` — status label keys

## Implementation order (batched, verify after each)

1. Infrastructure: Transloco config + empty en/vi files + language switcher + currency service + appCurrency pipe. Verify toggle flips a couple of sample strings and currency.
2. Shared + home + navbar/footer strings.
3. Products list + product detail + cart + checkout.
4. Auth (login/register/forgot) + orders + order detail + profile.
5. Admin (dashboard, products, categories, brands, orders, users).

## Out of scope

- Backend/API/schema/business logic (prices stay USD in DB).
- Additional languages beyond EN/VI.
- Translating dynamic content from the DB (product names, category names) — those display as stored.

## Success criteria

- A navbar toggle switches the entire UI between English and Vietnamese live, no reload.
- Default language is Vietnamese on first visit; choice persists across reloads via `localStorage`.
- Prices show `$` (USD) in English and `₫` (VND, converted via live rate with fallback) in Vietnamese.
- Dates localize with the active language.
- No hardcoded user-facing English strings remain in the touched components.
- App builds clean; verified by toggling in the browser at `http://localhost:4201`.
