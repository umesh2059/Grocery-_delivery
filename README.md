# FreshCart — Grocery Delivery App

A responsive React grocery delivery application built with TypeScript, Tailwind CSS, and Zustand.

## Setup & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check
npx tsc -b --noEmit

# Lint
npm run lint

# Production build
npm run build
npm run preview
```

The dev server runs at `http://localhost:5173`.

## Architecture

```
src/
├── api/
│   └── mockApi.ts          # Mock search API with variable latency (200-1200ms)
├── data/
│   └── products.ts         # Product dataset (16 items), types, and query helpers
├── pages/
│   ├── HomePage.tsx         # Hero, featured products, new arrivals, categories
│   ├── ProductDetailPage.tsx # Product image, description, add-to-cart, related items
│   ├── CartPage.tsx         # Cart items with quantity controls, order summary
│   ├── SearchPage.tsx       # Search + category filter with stale response protection
│   ├── CheckoutPage.tsx     # Checkout form with success/failure states
│   └── LoginPage.tsx        # Email/password login with success message
├── stores/
│   └── cartStore.ts         # Zustand cart store with localStorage persistence
├── App.tsx                  # Route configuration (react-router-dom)
├── main.tsx                 # App entry point
└── index.css                # Tailwind imports + custom utilities
```

### Stack

| Concern | Choice |
|---------|--------|
| Framework | React 19 (Vite) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| State Management | Zustand (persisted to localStorage) |
| Routing | react-router-dom v7 |
| UI Libraries | None — all components hand-built |

### Key Features

- **Stale search response protection:** `AbortController` + request ID gating prevents out-of-order API responses from overwriting the UI. Includes a debug panel to observe the behaviour.
- **Persisted cart with consistency checks:** Cart survives refreshes via `zustand/persist`. On rehydration, validates items against the current dataset — removes deleted products, adjusts over-stock quantities, surfaces issues to the UI.
- **Checkout with success/failure states:** Simulated payment with ~70% success rate, processing spinner, retry on failure.
- **Responsive design:** Mobile-first with thoughtful desktop adaptations (4-column grids, sticky sidebar, inline category nav).
- **UX states:** Loading skeletons (search page), empty states (cart, search), error + retry (search), keyboard accessibility with visible focus rings.

## Routes

| Route | Page |
|-------|------|
| `/` or `/homepage` | Home / catalog |
| `/product/:productId` | Product detail |
| `/cart` | Shopping cart |
| `/search` | Search & category browse |
| `/checkout` | Checkout form + result |
| `/login` | Login |

## Known Limitations

- **No real backend** — all data is static JSON; the mock API simulates latency but doesn't persist across sessions.
- **No real authentication** — the login page accepts any email/password and shows a success message. No session/token management.
- **No image fallbacks** — product images load from Unsplash; if the CDN is down, images show broken.
- **Single Zustand store for cart** — the brief suggests separate stores where justified. A `favoritesStore` and `userStore` could be added but weren't needed for the current scope.
- **No automated tests** — stale response protection is demonstrated via the debug panel rather than a test suite.

## What I'd Improve With Another Day

1. **Unit + integration tests** — test cart validation logic, stale response handling with controlled timers, checkout state transitions.
2. **Favourites store** — separate Zustand store for wishlisted products with its own persistence.
3. **Image fallbacks** — `onError` handlers with placeholder SVGs for broken product images.
4. **Mobile hamburger menu** — proper slide-out navigation for category browsing on mobile.
5. **Accessibility audit** — screen reader testing, ARIA live regions for cart count updates, proper focus management on route transitions.
6. **Animation polish** — page transitions, add-to-cart micro-animation, skeleton shimmer effect.
