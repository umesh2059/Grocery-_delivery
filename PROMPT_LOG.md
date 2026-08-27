# Prompt Log

## Overview

AI tool used: **Claude Code** (Anthropic CLI agent)  
Model: Claude  
Usage: Pair programming — AI generated code while I reviewed, tested, and directed the implementation page by page.

---

## Prompt 1: Project Setup + Products Data + All Pages

**Prompt:** Provided the full assignment brief (`instructions/01_setup.md`) and asked to implement: products data file, all 6 routes configured with React Router, and each page (HomePage, ProductDetailPage, CartPage, SearchPage, CheckoutPage, LoginPage) — one at a time with commit checkpoints.

**What I used:**
- Generated `products.ts` with 16 products, all required fields (name, price, discount, originalPrice, image, description, category, stock, rating, tags, etc.)
- Generated the `Product` interface and helper functions (`getProductById`, `getProductsByCategory`, `getFeaturedProducts`, `getNewProducts`, `searchProducts`)
- Generated all page components with Tailwind CSS styling
- Generated Zustand cart store with localStorage persistence
- Generated mock API with variable latency and AbortController

**What I changed/rejected:**
- Reviewed each page before committing — checked responsive breakpoints, verified cart store logic
- Directed the AI to implement one page at a time rather than dumping everything at once
- Asked for incremental commits so each page has its own commit history

**Verification:** Ran `npm run dev`, manually tested each page, verified cart persistence across refreshes, tested search with rapid typing.

## Prompt 2: CheckoutPage Implementation

**Prompt:** The CheckoutPage was initially a placeholder ("Coming Soon"). Asked AI to build it with shipping form, order summary, and success/failure states.

**What I used:**
- Generated the full CheckoutPage with 4 states: form, processing, success, failure
- Shipping form with name, address, phone fields
- Order summary sidebar matching CartPage's layout
- Random success/failure simulation (~70% success rate)

**What I changed/rejected:** Accepted the implementation as generated after reviewing the state machine logic and ensuring cart clears only on success.

**Verification:** Submitted the form multiple times, confirmed both success and failure states render correctly, verified cart is cleared on success but preserved on failure.

## Prompt 3: TypeScript Strict Mode

**Prompt:** Asked to enable `strict: true` in tsconfig and fix any resulting type errors.

**What I used:** Added `"strict": true` to `tsconfig.app.json`.

**What I changed/rejected:** No changes needed — the codebase was already strictly typed (no `any`, proper type guards).

**Verification:** Ran `npx tsc -b --noEmit` — zero errors. Ran `npx vite build` — build succeeded.

## Prompt 4: Documentation Files

**Prompt:** Asked to create DESIGN_NOTES.md, DECISIONS.md, DEBUGGING.md, PROMPT_LOG.md, and README.md.

**What I used:** Generated all documentation files based on actual implementation details and decisions made during development.

**What I changed/rejected:** Reviewed and ensured all documented decisions match the actual code.

**Verification:** Cross-referenced each documented decision with the source code to confirm accuracy.

---

## What AI Got Wrong / What I Corrected

### Example 1: CheckoutPage was initially a placeholder

The first pass at CheckoutPage was a "Coming Soon" stub with just a link back to cart and homepage. This missed the assignment requirement for "checkout result: success and failure states." I caught this during review and directed the AI to build a full checkout flow with form, processing animation, and both success/failure result screens.

### Example 2: Tailwind class naming

The AI used `flex-shrink-0` in some places, which is the older Tailwind v3 syntax. Tailwind v4 uses the canonical `shrink-0` class. While both work (Tailwind v4 supports the legacy names), using the canonical form is preferred for consistency. I flagged this from linter warnings and could update across the codebase.
