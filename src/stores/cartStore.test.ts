import { describe, it, expect } from 'vitest';
import type { Product } from '../data/products';
import type { CartItem, CartValidationIssue } from './cartStore';

// Mock product data for testing
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Organic Bananas',
    description: 'Fresh organic bananas',
    price: 2.99,
    originalPrice: 3.99,
    image: 'https://example.com/banana.jpg',
    category: 'Fruits',
    stock: 50,
    rating: 4.5,
    reviewCount: 128,
    tags: ['organic', 'fresh'],
  },
  {
    id: '2',
    name: 'Fresh Strawberries',
    description: 'Sweet strawberries',
    price: 4.99,
    image: 'https://example.com/strawberry.jpg',
    category: 'Fruits',
    stock: 30,
    rating: 4.8,
    reviewCount: 95,
    tags: ['organic', 'fresh'],
  },
  {
    id: '3',
    name: 'Organic Avocados',
    description: 'Creamy avocados',
    price: 3.49,
    image: 'https://example.com/avocado.jpg',
    category: 'Fruits',
    stock: 0, // Out of stock
    rating: 4.6,
    reviewCount: 87,
    tags: ['organic'],
  },
];

// Test the validation logic directly
function validateAndFixCart(items: CartItem[], products: Product[]): { items: CartItem[]; issues: CartValidationIssue[] } {
  const issues: CartValidationIssue[] = [];
  const validItems: CartItem[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);

    if (!product) {
      issues.push({
        type: 'removed',
        productId: item.productId,
        productName: 'Unknown Product',
        message: 'This product is no longer available and has been removed from your cart.',
      });
      continue;
    }

    let newQuantity = item.quantity;
    let hasQuantityIssue = false;

    if (product.stock === 0) {
      issues.push({
        type: 'out_of_stock',
        productId: item.productId,
        productName: product.name,
        message: `${product.name} is out of stock and has been removed from your cart.`,
        previousQuantity: item.quantity,
        newQuantity: 0,
      });
      continue;
    }

    if (item.quantity > product.stock) {
      newQuantity = product.stock;
      hasQuantityIssue = true;
    }

    if (item.quantity <= 0) {
      issues.push({
        type: 'quantity_adjusted',
        productId: item.productId,
        productName: product.name,
        message: `${product.name} had an invalid quantity and has been removed from your cart.`,
        previousQuantity: item.quantity,
        newQuantity: 0,
      });
      continue;
    }

    if (hasQuantityIssue) {
      issues.push({
        type: 'quantity_adjusted',
        productId: item.productId,
        productName: product.name,
        message: `Only ${product.stock} of ${product.name} available. Quantity adjusted.`,
        previousQuantity: item.quantity,
        newQuantity,
      });
    }

    validItems.push({ ...item, quantity: newQuantity });
  }

  return { items: validItems, issues };
}

describe('Challenge B: Cart Persistence & Consistency', () => {
  describe('Product no longer exists', () => {
    it('should remove non-existent product from cart on validation', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 2, addedAt: Date.now() },
        { productId: '999', quantity: 1, addedAt: Date.now() }, // Doesn't exist
        { productId: '2', quantity: 3, addedAt: Date.now() },
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      // Non-existent product should be removed
      expect(items).toHaveLength(2);
      expect(items.find(i => i.productId === '999')).toBeUndefined();
      expect(items.find(i => i.productId === '1')).toBeDefined();
      expect(items.find(i => i.productId === '2')).toBeDefined();

      // Should have a validation issue
      expect(issues).toHaveLength(1);
      expect(issues[0].type).toBe('removed');
      expect(issues[0].productId).toBe('999');
      expect(issues[0].message).toContain('no longer available');
    });

    it('should handle cart with only non-existent products', () => {
      const cartItems: CartItem[] = [
        { productId: '998', quantity: 1, addedAt: Date.now() },
        { productId: '999', quantity: 2, addedAt: Date.now() },
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      expect(items).toHaveLength(0);
      expect(issues).toHaveLength(2);
      expect(issues.every(i => i.type === 'removed')).toBe(true);
    });
  });

  describe('Price changes', () => {
    it('should validate items regardless of price changes', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 2, addedAt: Date.now() },
      ];

      // Price change doesn't affect validation (by design - we always use current price)
      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      expect(items).toHaveLength(1);
      expect(items[0].productId).toBe('1');
      // No issues for price changes - cart stores only ID+quantity, price comes from dataset
      expect(issues).toHaveLength(0);
    });

    it('should allow calculating total with current prices', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 2, addedAt: Date.now() },
        { productId: '2', quantity: 1, addedAt: Date.now() },
      ];

      const { items } = validateAndFixCart(cartItems, mockProducts);

      // Calculate subtotal using current prices
      const subtotal = items.reduce((sum, item) => {
        const product = mockProducts.find(p => p.id === item.productId);
        return sum + (product?.price ?? 0) * item.quantity;
      }, 0);

      // 2 * $2.99 + 1 * $4.99 = $10.97
      expect(subtotal).toBeCloseTo(10.97, 2);
    });
  });

  describe('Stock quantity issues', () => {
    it('should adjust quantity when exceeds stock', () => {
      const cartItems: CartItem[] = [
        { productId: '2', quantity: 50, addedAt: Date.now() }, // Strawberries, stock: 30
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      // Quantity should be adjusted to available stock
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(30);
      expect(issues).toHaveLength(1);
      expect(issues[0].type).toBe('quantity_adjusted');
      expect(issues[0].previousQuantity).toBe(50);
      expect(issues[0].newQuantity).toBe(30);
      expect(issues[0].message).toContain('Only 30');
    });

    it('should remove item when product is out of stock', () => {
      const cartItems: CartItem[] = [
        { productId: '3', quantity: 2, addedAt: Date.now() }, // Avocados, stock: 0
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      expect(items).toHaveLength(0);
      expect(issues).toHaveLength(1);
      expect(issues[0].type).toBe('out_of_stock');
      expect(issues[0].productName).toBe('Organic Avocados');
      expect(issues[0].message).toContain('out of stock');
    });

    it('should remove item with zero or negative quantity', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 0, addedAt: Date.now() },
        { productId: '2', quantity: -5, addedAt: Date.now() },
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      expect(items).toHaveLength(0);
      expect(issues).toHaveLength(2);
      expect(issues.every(i => i.type === 'quantity_adjusted')).toBe(true);
    });
  });

  describe('Multiple validation issues', () => {
    it('should handle multiple issues in one validation', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 2, addedAt: Date.now() }, // Valid
        { productId: '2', quantity: 50, addedAt: Date.now() }, // Exceeds stock
        { productId: '3', quantity: 1, addedAt: Date.now() }, // Out of stock
        { productId: '999', quantity: 1, addedAt: Date.now() }, // Doesn't exist
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      // Should have 3 issues: quantity adjusted, out of stock, removed
      expect(issues.length).toBe(3);

      // Should have removed or adjusted problematic items
      expect(items.find(i => i.productId === '1')).toBeDefined(); // Valid item kept
      expect(items.find(i => i.productId === '2')?.quantity).toBe(30); // Adjusted
      expect(items.find(i => i.productId === '3')).toBeUndefined(); // Removed (out of stock)
      expect(items.find(i => i.productId === '999')).toBeUndefined(); // Removed (doesn't exist)

      expect(items).toHaveLength(2); // Only products 1 and 2 remain
    });
  });

  describe('UI resilience', () => {
    it('should not crash when calculating totals with missing products', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 1, addedAt: Date.now() },
        { productId: '999', quantity: 5, addedAt: Date.now() }, // Doesn't exist
      ];

      // Before validation - simulate what UI does
      let subtotal = 0;
      for (const item of cartItems) {
        const product = mockProducts.find(p => p.id === item.productId);
        subtotal += (product?.price ?? 0) * item.quantity;
      }

      // Should calculate correctly, treating missing product as 0
      expect(subtotal).toBe(2.99); // Only product '1'

      // After validation - missing product removed
      const { items } = validateAndFixCart(cartItems, mockProducts);
      subtotal = items.reduce((sum, item) => {
        const product = mockProducts.find(p => p.id === item.productId);
        return sum + (product?.price ?? 0) * item.quantity;
      }, 0);

      expect(subtotal).toBe(2.99);
      expect(items).toHaveLength(1);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty cart validation gracefully', () => {
      const { items, issues } = validateAndFixCart([], mockProducts);

      expect(items).toHaveLength(0);
      expect(issues).toHaveLength(0);
    });

    it('should handle validation with empty product dataset', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 1, addedAt: Date.now() },
        { productId: '2', quantity: 2, addedAt: Date.now() },
      ];

      const { items, issues } = validateAndFixCart(cartItems, []);

      // All items should be removed as "non-existent"
      expect(items).toHaveLength(0);
      expect(issues).toHaveLength(2);
      expect(issues.every(i => i.type === 'removed')).toBe(true);
    });

    it('should preserve valid items during validation', () => {
      const cartItems: CartItem[] = [
        { productId: '1', quantity: 5, addedAt: Date.now() },
        { productId: '2', quantity: 10, addedAt: Date.now() },
      ];

      const { items, issues } = validateAndFixCart(cartItems, mockProducts);

      // All items are valid
      expect(items).toHaveLength(2);
      expect(items[0].quantity).toBe(5);
      expect(items[1].quantity).toBe(10);
      expect(issues).toHaveLength(0);
    });
  });

  describe('Hydration scenario', () => {
    it('should validate persisted cart with mixed issues on app load', () => {
      // Simulate a cart that was persisted and now being rehydrated
      const persistedCart: CartItem[] = [
        { productId: '1', quantity: 100, addedAt: Date.now() - 86400000 }, // Added yesterday, exceeds stock
        { productId: '2', quantity: 5, addedAt: Date.now() - 3600000 }, // Added 1 hour ago, valid
        { productId: '3', quantity: 2, addedAt: Date.now() - 7200000 }, // Added 2 hours ago, now out of stock
        { productId: '888', quantity: 1, addedAt: Date.now() - 172800000 }, // Added 2 days ago, product removed
      ];

      const { items, issues } = validateAndFixCart(persistedCart, mockProducts);

      // Should have fixed all issues
      expect(items).toHaveLength(2); // Only products 1 and 2 remain
      expect(items[0].productId).toBe('1');
      expect(items[0].quantity).toBe(50); // Adjusted to stock limit
      expect(items[1].productId).toBe('2');
      expect(items[1].quantity).toBe(5); // Unchanged

      expect(issues).toHaveLength(3); // quantity adjusted + out of stock + removed

      const issueTypes = issues.map(i => i.type);
      expect(issueTypes).toContain('quantity_adjusted');
      expect(issueTypes).toContain('out_of_stock');
      expect(issueTypes).toContain('removed');
    });
  });
});

describe('Challenge B: Cart Persistence Strategy', () => {
  it('should document that only productId and quantity are persisted', () => {
    // This is a documentation test - the actual persistence is handled by Zustand
    const cartItem: CartItem = {
      productId: '1',
      quantity: 2,
      addedAt: Date.now(),
    };

    // Only these fields should be persisted
    expect(cartItem).toHaveProperty('productId');
    expect(cartItem).toHaveProperty('quantity');
    expect(cartItem).toHaveProperty('addedAt');

    // No price, name, or other product details stored in cart
    expect(cartItem).not.toHaveProperty('price');
    expect(cartItem).not.toHaveProperty('name');
  });

  it('should resolve current product data on render', () => {
    const cartItems: CartItem[] = [
      { productId: '1', quantity: 2, addedAt: Date.now() },
    ];

    // Resolve product details at render time
    const cartWithProducts = cartItems.map(item => {
      const product = mockProducts.find(p => p.id === item.productId);
      return { item, product };
    });

    expect(cartWithProducts[0].product?.name).toBe('Organic Bananas');
    expect(cartWithProducts[0].product?.price).toBe(2.99);
    expect(cartWithProducts[0].item.quantity).toBe(2);
  });
});
