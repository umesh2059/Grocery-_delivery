# Engineering Challenges Implementation Summary

## Overview

Both engineering challenges have been successfully implemented with comprehensive tests, UI feedback, and reproducible demos.

---

## ✅ Challenge A: Stale Search Response Protection

### Implementation Strategy
**Location:** `src/api/mockApi.ts`

**Approach:** Dual-layer protection using AbortController + Request ID validation

```typescript
export function createSearchController() {
  let currentRequestId = 0;
  let abortController: AbortController | null = null;

  return {
    search: async (params: SearchParams): Promise<SearchResponse> => {
      // Layer 1: Cancel previous request
      if (abortController) {
        abortController.abort();
      }
      
      abortController = new AbortController();
      const requestId = generateRequestId();
      currentRequestId = requestId;

      const response = await searchProductsApi(params, { 
        signal: abortController.signal 
      });
      
      // Layer 2: Validate response is still current
      if (response.requestId !== currentRequestId) {
        throw new DOMException("Stale response discarded", "AbortError");
      }
      
      return response;
    }
  };
}
```

### Features
- ✅ Variable API latency (200-1200ms) to simulate real-world conditions
- ✅ AbortController cancels in-flight requests when new search starts
- ✅ Request ID validation prevents stale responses from updating state
- ✅ Cleared setTimeout in aborted requests (no wasted computation)

### User-Facing Demo
**Location:** Search page (`/search`)

A collapsible debug panel shows:
- Current Request ID (increments with each search)
- Last Completed Request ID (only successful responses)
- Live status indicator (SEARCHING / IDLE)
- Variable latency notice

**How to Test:**
1. Run `npm run dev`
2. Navigate to `/search`
3. Expand "Stale Response Debug Panel"
4. Type quickly: `m` → `mi` → `mil` → `milk`
5. Watch request IDs increment while only the final search updates the UI

### Automated Tests
**Location:** `src/api/mockApi.test.ts`

```bash
npm run test:run
```

**Tests (8 passing):**
- ✅ Variable latency verification (200-1200ms)
- ✅ Request ID generation and sequencing
- ✅ Response structure (requestId, timestamp, products)
- ✅ AbortSignal functionality
- ✅ Search query matching
- ✅ Category filtering

### Decision Rationale
**From DECISIONS.md:**

> **Choice:** AbortController + request ID (dual protection). The `createSearchController` aborts the previous AbortController on each new search, so in-flight requests are truly cancelled. As a second layer, the response's `requestId` is compared against `currentRequestId` — if they don't match, the response is discarded.
>
> **Trade-off:** Slightly more complex than debounce-only, but guarantees correctness.

---

## ✅ Challenge B: Persisted Cart Consistency

### Implementation Strategy
**Location:** `src/stores/cartStore.ts`

**Approach:** Persist product IDs + quantities only; validate on hydration

```typescript
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      validationIssues: [],
      
      hydrate: (products: Product[]) => {
        const { items, issues } = validateAndFixCart(get().items, products);
        set({ items, validationIssues: issues });
      },
      
      // ... other methods
    }),
    {
      name: "freshcart-cart",
      storage: createJSONStorage(() => localStorage),
      // Only persist IDs and quantities, not full product objects
      partialize: (state) => ({ items: state.items }),
    }
  )
);
```

### Validation Logic
The `validateAndFixCart` function handles all edge cases:

1. **Product no longer exists** → Removed from cart, issue logged
2. **Product out of stock** → Removed from cart, issue logged
3. **Quantity exceeds stock** → Adjusted to max available, issue logged
4. **Invalid quantity (≤0)** → Removed from cart, issue logged
5. **Price changes** → Always uses current price (no issue needed)

### Hydration Flow
**Location:** `src/App.tsx`

```typescript
function App() {
  const hydrate = useCartStore((state) => state.hydrate);

  useEffect(() => {
    hydrate(products); // Validate cart on app load
  }, [hydrate]);

  return <BrowserRouter>{/* routes */}</BrowserRouter>;
}
```

### User-Facing Feedback
**Location:** `src/pages/CartPage.tsx`

When validation issues are detected, a dismissible yellow banner displays:
```
⚠ Cart Updated

• This product is no longer available and has been removed from your cart.
• Only 30 of Fresh Strawberries available. Quantity adjusted.
• Organic Avocados is out of stock and has been removed from your cart.
```

### Manual Testing Scenarios

**Scenario 1: Product Removed from Dataset**
```javascript
// In browser DevTools console:
const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
cart.items.push({productId: "999", quantity: 3, addedAt: Date.now()})
localStorage.setItem('freshcart-cart', JSON.stringify(cart))
// Refresh page → Warning appears
```

**Scenario 2: Quantity Exceeds Stock**
```javascript
const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
cart.items[0].quantity = 999 // Exceeds product stock
localStorage.setItem('freshcart-cart', JSON.stringify(cart))
// Refresh → Quantity adjusted to available stock
```

**Scenario 3: Product Out of Stock**
- Modify `src/data/products.ts` → Set a product's `stock: 0`
- Refresh → Product removed with warning

**Scenario 4: Price Change**
- Modify a product's price in dataset
- Refresh → Cart shows new price (no warning, by design)

### Automated Tests
**Location:** `src/stores/cartStore.test.ts`

```bash
npm run test:run
```

**Tests (15 passing):**
- ✅ Product removal when no longer exists
- ✅ Quantity adjustment when exceeds stock
- ✅ Out-of-stock product removal
- ✅ Invalid quantity handling
- ✅ Multiple simultaneous issues
- ✅ Price change handling (always current price)
- ✅ Empty cart validation
- ✅ Empty product dataset handling
- ✅ UI resilience (no crashes with missing products)
- ✅ Hydration scenario with mixed issues

### Decision Rationale
**From DECISIONS.md:**

> **Choice:** Persist IDs + quantities only, with a `validateAndFixCart` function that runs on rehydration. This function:
> - Removes items whose product ID no longer exists
> - Adjusts quantities that exceed current stock
> - Removes items with zero or negative quantities
> - Surfaces issues as `CartValidationIssue` objects for UI display
>
> **Trade-off:** Prices are always current (no stale price risk), but the cart depends on the product dataset being available at render time.

---

## Test Results

### All Tests Passing ✅
```bash
npm run test:run
```

```
✓ src/api/mockApi.test.ts (8 tests)
✓ src/stores/cartStore.test.ts (15 tests)

Test Files  2 passed (2)
Tests       23 passed (23)
Duration    4.70s
```

### Build Verification ✅
```bash
npm run build
```

```
✓ built in 428ms
dist/index.html                   0.46 kB
dist/assets/index-BZaIHd2T.css   28.15 kB
dist/assets/index-DSx2uhW-.js   287.66 kB
```

---

## Files Modified/Created

### Core Implementation
- ✅ `src/api/mockApi.ts` - Search API with variable latency + controller
- ✅ `src/stores/cartStore.ts` - Cart persistence with validation
- ✅ `src/App.tsx` - Added cart hydration on mount
- ✅ `src/pages/CartPage.tsx` - Added validation UI feedback
- ✅ `src/pages/SearchPage.tsx` - Already had debug panel

### Testing Infrastructure
- ✅ `vitest.config.ts` - Vitest configuration
- ✅ `src/test/setup.ts` - Test setup with cleanup
- ✅ `src/api/mockApi.test.ts` - Challenge A tests
- ✅ `src/stores/cartStore.test.ts` - Challenge B tests
- ✅ `package.json` - Added test scripts

### Documentation
- ✅ `DECISIONS.md` - Already existed with comprehensive rationale
- ✅ `TESTING.md` - Manual testing guide
- ✅ `IMPLEMENTATION_SUMMARY.md` - This file

---

## How to Run

### Development Server
```bash
npm run dev
```
Then navigate to:
- `/search` - Test Challenge A with debug panel
- `/cart` - Test Challenge B validation feedback

### Run Tests
```bash
# Run once
npm run test:run

# Watch mode
npm test

# With UI
npm run test:ui
```

### Build for Production
```bash
npm run build
```

---

## Key Takeaways

### Challenge A: Stale Search Response Protection
- **Problem:** User types quickly, Request A starts, Request B starts, Request B completes first, then Request A completes and overwrites newer results
- **Solution:** Dual protection - abort old requests AND validate response IDs
- **Proof:** Debug panel shows request IDs, only latest updates UI
- **Result:** Race condition eliminated

### Challenge B: Persisted Cart Consistency
- **Problem:** Cart persists across refreshes but products can be removed, go out of stock, or change price
- **Solution:** Store only IDs+quantities, validate on load, fix issues automatically
- **Proof:** Validation banner shows detected issues, cart state corrects itself
- **Result:** Resilient cart that handles all edge cases gracefully

---

## Status: ✅ Complete

Both engineering challenges are fully implemented with:
- ✅ Working production code
- ✅ Comprehensive automated tests (23/23 passing)
- ✅ User-facing demos and debug tools
- ✅ Clear documentation
- ✅ Design decisions documented
- ✅ Build verification successful

**Ready for review and deployment.**
