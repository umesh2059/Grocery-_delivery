# Testing Documentation

## Challenge A: Stale Search Response Protection

### Automated Tests
Location: `src/api/mockApi.test.ts`

The automated tests verify:
- Variable API latency (200-1200ms)
- Request ID generation and sequencing
- AbortSignal functionality
- Response structure (requestId, timestamp, products)
- Category filtering
- Search query matching

### Manual Testing / Demo Mode

#### How to Test:
1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to the Search page: `http://localhost:5173/search`

3. **Enable the Debug Panel:**
   - Click "Stale Response Debug Panel" to expand it
   - The panel shows:
     - Current Request ID (increments with each search)
     - Last Completed Request ID (only successful responses)
     - Status (SEARCHING or IDLE)
     - Variable latency indicator (200-1200ms)

4. **Trigger the Race Condition:**
   - Type quickly in the search box: `m` → `mi` → `mil` → `milk`
   - Watch the debug panel update in real-time
   - Observe that only the LAST search result updates the UI

#### Expected Behavior:
- ✅ Each keystroke creates a new request with incrementing ID
- ✅ Previous in-flight requests are aborted (AbortController)
- ✅ Only the most recent search result updates the product list
- ✅ Stale responses are discarded even if they return after newer ones

#### Proof:
- The debug panel displays the current and completed request IDs
- Console shows "AbortError" for cancelled requests (this is correct behavior)
- Product list only shows results from the most recent query

---

## Challenge B: Persisted Cart Consistency

### Automated Tests
Location: `src/stores/cartStore.test.ts`

The automated tests verify the `validateAndFixCart` function handles:
- **Product removal:** Items no longer in dataset are removed
- **Stock limits:** Quantities exceeding stock are adjusted
- **Out of stock:** Items with 0 stock are removed
- **Invalid quantities:** Zero or negative quantities are removed
- **Multiple issues:** Correctly handles carts with several problems
- **Empty carts:** Gracefully handles edge cases
- **UI resilience:** Calculations don't crash with missing products

### Manual Testing / Demo Mode

#### Setup - Create Issues in Persisted Cart:

1. **Start the app and add items:**
   ```bash
   npm run dev
   ```
   Navigate to the homepage, add several products to cart

2. **Create test scenarios** (modify `src/data/products.ts` or browser localStorage):

   **Scenario A: Product No Longer Exists**
   - Add product to cart
   - In DevTools Console:
     ```javascript
     // View current cart
     JSON.parse(localStorage.getItem('freshcart-cart'))
     
     // Add a fake product ID
     const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
     cart.items.push({productId: "999", quantity: 3, addedAt: Date.now()})
     localStorage.setItem('freshcart-cart', JSON.stringify(cart))
     ```
   - Refresh the page
   - Navigate to `/cart`
   - **Expected:** Yellow warning banner shows product was removed

   **Scenario B: Stock Quantity Exceeded**
   - Add "Fresh Strawberries" (stock: 30) to cart
   - In DevTools Console:
     ```javascript
     const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
     cart.items[0].quantity = 50 // Exceeds stock of 30
     localStorage.setItem('freshcart-cart', JSON.stringify(cart))
     ```
   - Refresh and go to `/cart`
   - **Expected:** Warning shows quantity adjusted from 50 to 30

   **Scenario C: Product Out of Stock**
   - Modify `src/data/products.ts`: Set a product's `stock: 0`
   - Rebuild/refresh
   - **Expected:** Warning shows product removed (out of stock)

   **Scenario D: Price Change**
   - Modify a product's price in `src/data/products.ts`
   - Add it to cart before the change
   - Update the price and refresh
   - **Expected:** Cart shows NEW price (no warning, by design)

#### Expected Behavior:
- ✅ Cart validates on app load (see `App.tsx`)
- ✅ Validation issues show in yellow banner on Cart page
- ✅ Each issue has a descriptive message
- ✅ User can dismiss the warning banner
- ✅ Cart items are automatically fixed
- ✅ Totals calculate correctly even with missing products
- ✅ No crashes or errors

#### Proof:
- Validation banner appears with specific issues
- Cart state is corrected automatically
- Checkout totals are accurate
- App remains stable with corrupted data

---

## Running All Tests

```bash
# Run all automated tests
npm test

# Run tests in watch mode
npm run test

# Run tests with UI
npm run test:ui
```

## Implementation Details

### Challenge A: Stale Response Protection
- **Location:** `src/api/mockApi.ts`
- **Strategy:** AbortController + Request ID validation (dual protection)
- **Components:** `SearchPage.tsx` with debug panel

### Challenge B: Cart Persistence
- **Location:** `src/stores/cartStore.ts`
- **Strategy:** Persist IDs only, validate on hydration
- **Components:** `App.tsx` (hydration), `CartPage.tsx` (UI feedback)
- **Decisions:** Documented in `DECISIONS.md`
