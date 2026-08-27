# Debugging Log

## Issue 1: Zustand `onRehydrateStorage` Not Triggering Cart Validation

**Symptom:** After adding items to the cart and refreshing the page, the `validationIssues` array was always empty even when a product's stock was manually reduced in `products.ts` to be lower than the persisted cart quantity.

**Diagnosis:** The `onRehydrateStorage` callback in Zustand's `persist` middleware fires after the persisted state is restored, but the callback receives the raw store state — not the fully initialized store. Calling `validateAndFixCart` inside `onRehydrateStorage` and assigning its result to `state.items` worked for the items array, but `set()` isn't available in that callback the same way it is inside store actions.

**Root cause:** The `onRehydrateStorage` callback has access to the rehydrated `state` object but modifying it directly (e.g., `state.items = newItems`) mutates state outside of Zustand's update cycle. The `hydrate` method that was being assigned inside `onRehydrateStorage` was creating a new closure over the pre-rehydration state rather than using the store's `set` function.

**Fix:** The `hydrate` action was defined properly in the store's action creators using `set` and `get`, which ensures it goes through Zustand's state update mechanism. The `onRehydrateStorage` callback was simplified to just re-assign the `hydrate` function on the rehydrated state object so it's available immediately after rehydration. The actual validation is triggered explicitly when cart-dependent pages mount (e.g., `CartPage`, `CheckoutPage`) by calling `validateCart(products)`.

**Verification:** Added an item to cart, changed the product's stock to 1 in `products.ts`, refreshed — the quantity was adjusted to 1 and a `CartValidationIssue` with type `quantity_adjusted` appeared.

## Issue 2: Search Page Infinite Re-render Loop with `useSearchParams`

**Symptom:** Opening the search page caused the browser tab to freeze. React DevTools showed thousands of re-renders. The console showed the URL updating repeatedly.

**Diagnosis:** Two `useEffect` hooks were fighting each other:
1. Effect A: reads `searchParams` → sets `selectedCategory` and `query` state.
2. Effect B: watches `selectedCategory` and `query` → writes back to `searchParams` via `setSearchParams`.

When Effect A ran, it set state, which triggered Effect B, which called `setSearchParams`, which changed `searchParams` (a new object reference every time `setSearchParams` is called), which re-triggered Effect A.

**Root cause:** `setSearchParams` creates a new `URLSearchParams` object on every call, causing `searchParams` (from `useSearchParams`) to change reference, which re-triggers Effect A, creating an infinite loop.

**Fix:** Effect A was changed to only run on mount (reading initial URL params). After that, component state is the source of truth, and Effect B syncs state → URL with `{ replace: true }`. The `searchParams` dependency was kept in Effect A but the effect body checks if the values actually differ before updating state. Additionally, `performSearch` was wrapped in `useCallback` to prevent it from being recreated on every render, which was also contributing to unnecessary effect re-runs.

**Verification:** Opening `/search?category=Fruits` loads with the Fruits category pre-selected. Typing in the search box updates the URL without freezing. Navigating away and back preserves the search state from the URL.
