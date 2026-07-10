# UI Redesign — Modern Minimal Re-skin

**Date:** 2026-07-10
**Scope:** Frontend (`ecommerce-frontend`) visual look & feel only. No changes to logic, services, models, routing, or the API.

## Goal

Move the storefront away from the generic deep-purple Angular Material look toward a **modern minimal** aesthetic: light/white surfaces, generous whitespace, a single teal accent, refined typography, and soft subtle shadows. Keep Angular Material as the component foundation — re-skin it rather than replace it.

## Approach

Design-token layer + Material theme retint + targeted component restyle.

1. **Design tokens** — a single source of truth as CSS custom properties in `styles.scss`, referenced everywhere instead of hardcoded hex values.
2. **Retint the Material M2 theme** so all Material components (buttons, form fields, toolbar, menus, snackbar) inherit the new palette automatically.
3. **Restyle shared components and the home page** to use tokens and the minimal treatment.

Rejected alternatives:
- Drop Material, write all CSS by hand — too large, high risk, unnecessary (YAGNI).
- Only swap palette colors + font, leave component styles — won't remove gradients / hardcoded purple, so it won't actually read as minimal.

## Design tokens

Colors:
- `--accent: #0D9488` (teal 600), `--accent-hover: #0F766E` (teal 700), `--accent-subtle: #F0FDFA` (teal 50)
- `--surface: #FFFFFF`, `--bg: #FAFAFA`, `--border: #E5E7EB`
- `--text: #111827`, `--text-muted: #6B7280`
- Semantic: `--success: #059669`, `--error: #DC2626`

Shape & elevation:
- `--radius: 12px`, `--radius-sm: 8px`
- `--shadow-sm: 0 1px 2px rgba(0,0,0,.04), 0 1px 3px rgba(0,0,0,.06)`
- `--shadow-md: 0 4px 12px rgba(0,0,0,.06), 0 2px 4px rgba(0,0,0,.04)`

Typography:
- Font: **Inter** (Google Fonts), loaded in `index.html`. Fallback `system-ui, sans-serif`.
- Headings weight 600–700, tighter letter-spacing on large headings; body 16px / line-height 1.6.

## Surface-by-surface

- **Navbar** — white background, dark text, thin bottom border (`--border`), sticky. Cart badge and Sign Up button use teal. Active link = subtle teal-subtle pill, not translucent white.
- **Hero (home)** — remove the purple→pink gradient. Light minimal hero (white / very light teal tint), large bold heading, ample whitespace, one solid teal CTA + one outlined CTA.
- **Product card** — softer `--shadow-sm`, 12px radius, teal price/accents, refined SALE badge, gentle hover lift.
- **Category card** — thin border, teal-subtle icon circle, teal border on hover.
- **Promo banner** — replace the orange gradient with a solid teal (or neutral-dark) band, white text.
- **Footer / auth forms (login, register, checkout)** — white surface, thin border, 12px radius, token-driven.

## Files touched

- `src/styles.scss` — token layer + Material theme retint + shared utility classes
- `src/index.html` — Inter font link
- `src/app/shared/components/navbar/navbar.component.ts`
- `src/app/shared/components/footer/footer.component.ts`
- `src/app/shared/components/product-card/product-card.component.ts`
- `src/app/shared/components/loading/loading.component.ts`
- `src/app/features/home/home.component.ts`

Other pages (products list, cart, checkout, admin) inherit the palette/typography automatically through tokens and the Material theme; deep per-page polish is deferred to a later phase.

## Out of scope

- Business logic, services, models, routing, API contracts.
- Deep redesign of admin, cart, checkout, product-detail internals (later phase).
- Responsive/mobile overhaul beyond what the re-skin naturally improves (later phase).

## Success criteria

- No hardcoded purple/orange remains in the touched components; colors come from tokens.
- Home, navbar, and product cards visibly read as clean, light, teal-accented modern minimal.
- App builds with no new errors; existing functionality (add to cart, navigation, auth) unchanged.
- Verified visually in the browser at `http://localhost:4201`.
