# Cart Persistence - Edge Case Handling Explained

## Overview

The cart stores **only product IDs and quantities** in localStorage, not full product data. When the app loads, it validates the cart against the current product dataset and automatically fixes any issues.

---

## The Core Validation Function

Located in: `src/stores/cartStore.ts` (lines 37-101)

```typescript
function validateAndFixCart(items: CartItem[], products: Product[]): 
  { items: CartItem[]; issues: CartValidationIssue[] } {
  
  const issues: CartValidationIssue[] = [];
  const validItems: CartItem[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    
    // CASE 1: Product deleted from datastore
    if (!product) {
      issues.push({
        type: "removed",
        productId: item.productId,
        productName: "Unknown Product",
        message: "This product is no longer available and has been removed from your cart.",
      });
      continue; // Skip this item - it won't be added to validItems
    }

    // CASE 2: Product stock is 0 (out of stock)
    if (product.stock === 0) {
      issues.push({
        type: "out_of_stock",
        productId: item.productId,
        productName: product.name,
        message: `${product.name} is out of stock and has been removed from your cart.`,
        previousQuantity: item.quantity,
        newQuantity: 0,
      });
      continue; // Skip this item
    }

    // CASE 3: Cart quantity exceeds available stock
    if (item.quantity > product.stock) {
      newQuantity = product.stock;
      issues.push({
        type: "quantity_adjusted",
        productId: item.productId,
        productName: product.name,
        message: `Only ${product.stock} of ${product.name} available. Quantity adjusted.`,
        previousQuantity: item.quantity,
        newQuantity: product.stock,
      });
    }

    // Add the item (fixed or unchanged) to validItems
    validItems.push({ ...item, quantity: newQuantity });
  }

  return { items: validItems, issues };
}
```

---

## Scenario Walkthroughs with Examples

### **Scenario 1: Product Deleted from DataStore** 🗑️

#### What's in localStorage:
```javascript
{
  items: [
    { productId: "1", quantity: 2 },
    { productId: "999", quantity: 3 },  // ⚠️ Product doesn't exist!
    { productId: "2", quantity: 1 }
  ]
}
```

#### What happens on page load:

1. **App.tsx calls `hydrate(products)`** (line 8 in App.tsx)
2. **validateAndFixCart runs:**
   ```
   Loop through cart items:
   - Item 1 (id: "1") → ✅ Found in products → Keep it
   - Item 999 → ❌ NOT found in products → Remove it, add issue
   - Item 2 (id: "2") → ✅ Found in products → Keep it
   ```

3. **Result:**
   ```javascript
   {
     items: [
       { productId: "1", quantity: 2 },
       { productId: "2", quantity: 1 }
       // Product 999 is GONE
     ],
     validationIssues: [
       {
         type: "removed",
         productId: "999",
         productName: "Unknown Product",
         message: "This product is no longer available and has been removed from your cart."
       }
     ]
   }
   ```

4. **User sees:** Yellow warning banner on cart page:
   ```
   ⚠ Cart Updated
   • This product is no longer available and has been removed from your cart.
   ```

---

### **Scenario 2: Product Stock = 0 (Out of Stock)** 📦

#### Initial State:
```javascript
// Cart in localStorage
{ productId: "4", quantity: 2 }

// Product in datastore
{
  id: "4",
  name: "Free-Range Eggs",
  stock: 0,  // ⚠️ Out of stock!
  price: 5.99
}
```

#### What happens:

1. **validateAndFixCart runs:**
   ```
   - Find product "4" → ✅ Found
   - Check stock: product.stock === 0 → ❌ Out of stock!
   - Don't add to validItems
   - Add issue
   ```

2. **Result:**
   ```javascript
   {
     items: [],  // Empty! Item removed
     validationIssues: [
       {
         type: "out_of_stock",
         productId: "4",
         productName: "Free-Range Eggs",
         message: "Free-Range Eggs is out of stock and has been removed from your cart.",
         previousQuantity: 2,
         newQuantity: 0
       }
     ]
   }
   ```

3. **User sees:**
   ```
   ⚠ Cart Updated
   • Free-Range Eggs is out of stock and has been removed from your cart.
   ```

---

### **Scenario 3: Cart Quantity > Available Stock** 📊

#### Initial State:
```javascript
// Cart in localStorage
{ productId: "1", quantity: 50 }

// Product in datastore
{
  id: "1",
  name: "Organic Bananas",
  stock: 5,  // ⚠️ Only 5 available, but cart has 50!
  price: 2.99
}
```

#### What happens:

1. **validateAndFixCart runs:**
   ```
   - Find product "1" → ✅ Found
   - Check stock: item.quantity (50) > product.stock (5) → ❌ Too many!
   - Adjust quantity to maximum available: newQuantity = 5
   - Add to validItems with adjusted quantity
   - Add issue to notify user
   ```

2. **Result:**
   ```javascript
   {
     items: [
       { productId: "1", quantity: 5 }  // Adjusted from 50 to 5
     ],
     validationIssues: [
       {
         type: "quantity_adjusted",
         productId: "1",
         productName: "Organic Bananas",
         message: "Only 5 of Organic Bananas available. Quantity adjusted.",
         previousQuantity: 50,
         newQuantity: 5
       }
     ]
   }
   ```

3. **User sees:**
   ```
   ⚠ Cart Updated
   • Only 5 of Organic Bananas available. Quantity adjusted.
   ```

4. **Cart displays:**
   - Organic Bananas: 5 items (not 50)
   - Quantity controls show: can't increase beyond 5

---

## When Does Validation Run?

### 1. **On App Load** (Most Important)
```typescript
// src/App.tsx
function App() {
  const hydrate = useCartStore((state) => state.hydrate);

  useEffect(() => {
    hydrate(products); // ← Validates cart on mount
  }, [hydrate]);
}
```

### 2. **When Updating Quantity**
The cart store prevents setting invalid quantities:
```typescript
updateQuantity: (productId: string, quantity: number) => {
  if (quantity <= 0) {
    return { items: items.filter(i => i.productId !== productId) };
  }
  // Update quantity
}
```

### 3. **In CartPage UI**
The UI prevents users from exceeding stock:
```typescript
<button
  onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
  disabled={item.quantity >= product.stock}  // ← Can't exceed stock
>
  Increase
</button>
```

---

## Visual Flow Diagram

```
┌─────────────────────────┐
│   User refreshes page   │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│  Zustand loads cart     │
│  from localStorage:     │
│  { productId: "999",    │
│    quantity: 3 }        │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│  App.tsx calls          │
│  hydrate(products)      │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│  validateAndFixCart()   │
│  runs for each item     │
└───────────┬─────────────┘
            │
            ↓
      ┌─────┴─────┐
      │  Product  │
      │  exists?  │
      └─────┬─────┘
            │
     ┌──────┴──────┐
     NO             YES
     │              │
     ↓              ↓
┌─────────┐   ┌──────────┐
│ Remove  │   │ Check    │
│ from    │   │ stock    │
│ cart    │   └────┬─────┘
└────┬────┘        │
     │        ┌────┴────┐
     │        Stock = 0?
     │        └────┬────┘
     │             │
     │      ┌──────┴───────┐
     │      YES            NO
     │      │              │
     │      ↓              ↓
     │  ┌─────────┐   ┌──────────┐
     │  │ Remove  │   │ Quantity │
     │  │ from    │   │ > stock? │
     │  │ cart    │   └────┬─────┘
     │  └────┬────┘        │
     │       │      ┌──────┴──────┐
     │       │      YES            NO
     │       │      │              │
     │       │      ↓              ↓
     │       │  ┌─────────┐   ┌─────────┐
     │       │  │ Adjust  │   │ Keep as │
     │       │  │ to max  │   │ is      │
     │       │  │ stock   │   └─────────┘
     │       │  └─────────┘
     │       │
     └───────┴──────────────────┐
                                │
                                ↓
                    ┌───────────────────┐
                    │  Add issue to     │
                    │  validationIssues │
                    └─────────┬─────────┘
                              │
                              ↓
                    ┌───────────────────┐
                    │  Update cart      │
                    │  state with       │
                    │  fixed items      │
                    └─────────┬─────────┘
                              │
                              ↓
                    ┌───────────────────┐
                    │  CartPage shows   │
                    │  yellow warning   │
                    │  banner           │
                    └───────────────────┘
```

---

## Live Demo Instructions

### Test Case 1: Product Deleted

1. **Add a product to cart:**
   - Go to homepage → Add "Organic Bananas" (id: "1")
   
2. **Simulate product deletion:**
   - Open DevTools Console
   - Run:
     ```javascript
     const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
     cart.items.push({productId: "999", quantity: 3, addedAt: Date.now()})
     localStorage.setItem('freshcart-cart', JSON.stringify(cart))
     ```

3. **Refresh the page**

4. **Go to /cart**

5. **Expected result:**
   - Yellow banner: "This product is no longer available and has been removed from your cart."
   - Only valid items remain

---

### Test Case 2: Out of Stock

1. **Current state:** Product ID "4" (Free-Range Eggs) has `stock: 0`

2. **Add it to cart via console:**
   ```javascript
   const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
   cart.items.push({productId: "4", quantity: 2, addedAt: Date.now()})
   localStorage.setItem('freshcart-cart', JSON.stringify(cart))
   ```

3. **Refresh page and go to /cart**

4. **Expected result:**
   - Banner: "Free-Range Eggs is out of stock and has been removed from your cart."
   - Item is gone from cart

---

### Test Case 3: Quantity Exceeds Stock

1. **Current state:** Product ID "1" (Organic Bananas) has `stock: 5`

2. **Set cart quantity higher:**
   ```javascript
   const cart = JSON.parse(localStorage.getItem('freshcart-cart'))
   cart.items = [{productId: "1", quantity: 50, addedAt: Date.now()}]
   localStorage.setItem('freshcart-cart', JSON.stringify(cart))
   ```

3. **Refresh page and go to /cart**

4. **Expected result:**
   - Banner: "Only 5 of Organic Bananas available. Quantity adjusted."
   - Quantity shows 5 (not 50)
   - Can't increase beyond 5

---

## Key Benefits of This Approach

✅ **Always shows current prices** - No stale price data  
✅ **Automatically fixes issues** - User doesn't see errors  
✅ **Clear communication** - User knows what changed  
✅ **Resilient** - App never crashes due to bad cart data  
✅ **Graceful degradation** - Removes problematic items, keeps valid ones  

---

## Summary Table

| Scenario | Detection | Action | User Notification |
|----------|-----------|--------|-------------------|
| **Product deleted** | `!product` | Remove from cart | "Product no longer available" |
| **Stock = 0** | `product.stock === 0` | Remove from cart | "Product out of stock" |
| **Quantity > Stock** | `quantity > product.stock` | Adjust to `product.stock` | "Only X available. Quantity adjusted." |
| **Quantity ≤ 0** | `quantity <= 0` | Remove from cart | "Invalid quantity removed" |
| **Price changed** | N/A - always uses current | Use current price | No notification (by design) |

---

This implementation ensures your cart is always in a valid state, no matter what changes happen to the product data! 🎉
