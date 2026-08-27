# Decisions

## 1. Stale Search Response Protection via AbortController + Request ID

**Ambiguity/Problem:** The mock API has variable latency (200–1200ms). When a user types quickly, Request A ("mi") may return after Request B ("milk"), overwriting correct results with stale data.

**Options considered:**
- **Debounce only:** Simple but doesn't prevent the race — a slow Request A can still land after a fast Request B.
- **Ignore stale responses by timestamp:** Compare response timestamps, discard older ones. Works but requires careful bookkeeping and doesn't cancel in-flight requests (wasting resources).
- **AbortController + request ID gating:** Cancel the previous request when a new one fires, and additionally verify the response's request ID matches the latest before applying it.

**Choice:** AbortController + request ID (dual protection). The `createSearchController` in `mockApi.ts` aborts the previous `AbortController` on each new search, so in-flight requests are truly cancelled (not just ignored). As a second layer, the response's `requestId` is compared against `currentRequestId` — if they don't match, the response is discarded with an `AbortError`.

**Trade-off:** Slightly more complex than debounce-only, but guarantees correctness. The AbortController also prevents wasted computation on the mock API side (the `setTimeout` is cleared). The debug panel on the search page makes this behaviour observable.

## 2. Cart Persistence Strategy — Zustand `persist` with Product ID Only

**Ambiguity/Problem:** The cart must survive page refreshes. We need to decide what to persist: full product snapshots or just product IDs + quantities.

**Options considered:**
- **Persist full product objects:** Cart data is self-contained and renders instantly. But if a product's price changes in the dataset, the cart shows stale prices — the user sees one price in the cart and a different price on the product page.
- **Persist product IDs + quantities only:** On load, resolve IDs against the current dataset. Prices are always current. But products that no longer exist in the dataset need handling.
- **Hybrid:** Persist IDs + quantities + a snapshot of the price at add time, show a "price changed" notice on mismatch.

**Choice:** Persist IDs + quantities only (`partialize: (state) => ({ items: state.items })`), with a `validateAndFixCart` function that runs on rehydration. This function:
- Removes items whose product ID no longer exists in the dataset.
- Adjusts quantities that exceed current stock.
- Removes items with zero or negative quantities.
- Surfaces issues as `CartValidationIssue` objects for UI display.

**Trade-off:** Prices are always current (no stale price risk), but the cart depends on the product dataset being available at render time. Since we use static mock data imported synchronously, this is always true. For a real API, we'd need a loading state during rehydration.

## 3. Search Page URL Sync — Bidirectional `useSearchParams`

**Ambiguity/Problem:** The search page receives category and query filters from multiple sources: URL params (clicking a category link from the homepage), user input (typing in the search box), and sidebar clicks. These need to stay in sync.

**Options considered:**
- **URL as source of truth:** Read from `useSearchParams` on every render, write on every change. Risk of infinite update loops if not careful with `useEffect` dependencies.
- **Component state as source of truth:** Ignore URL entirely, manage `query` and `selectedCategory` in React state. Simpler but loses shareable/bookmarkable URLs.
- **Bidirectional sync:** Initialize component state from URL params on mount, then sync state changes back to URL params. Two `useEffect` hooks — one reads URL → state, one writes state → URL.

**Choice:** Bidirectional sync with `useSearchParams`. On mount, URL params seed the component state. When the user types or clicks a category, state updates trigger a URL update (`setSearchParams` with `{ replace: true }` to avoid polluting history). The search itself is driven by the component state via a debounced effect.

**Trade-off:** Two `useEffect` hooks create a brief potential for a double render on initial load (URL → state → URL writeback). Using `replace: true` avoids browser history pollution. The debounce timer (300ms) in the search effect provides a natural buffer.

## 4. Checkout Simulation — Random Success/Failure with State Machine

**Ambiguity/Problem:** The checkout needs success and failure states, but there's no real payment API. We need a convincing simulation that lets users see both outcomes.

**Options considered:**
- **Always succeed:** Simple but doesn't demonstrate the failure state handling.
- **Toggle button:** Let the user choose success/failure before submitting. Clear for testing but unrealistic.
- **Random outcome:** ~70% success / ~30% failure on each attempt, with a processing spinner. Realistic and demonstrates both states naturally.

**Choice:** Random outcome with a state machine (`form → processing → success | failure`). The processing state shows a spinner for 1.5–2.5 seconds (simulating network latency). On success, the cart is cleared and an order confirmation is shown. On failure, the user gets a "Try Again" button that resets to the form state (preserving their input).

**Trade-off:** Users might need to submit multiple times to see the failure state, but the 30% failure rate means it surfaces quickly. The state machine approach keeps the component logic clean — each state renders a distinct UI with no conditional spaghetti.
