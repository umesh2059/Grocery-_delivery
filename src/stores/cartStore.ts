import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "../data/products";

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: number;
}

export interface CartValidationIssue {
  type: "removed" | "price_changed" | "quantity_adjusted" | "out_of_stock";
  productId: string;
  productName: string;
  message: string;
  previousQuantity?: number;
  newQuantity?: number;
  previousPrice?: number;
  currentPrice?: number;
}

interface CartState {
  items: CartItem[];
  validationIssues: CartValidationIssue[];
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItem: (productId: string) => CartItem | undefined;
  getTotalItems: () => number;
  getSubtotal: (products: Product[]) => number;
  validateCart: (products: Product[]) => CartValidationIssue[];
  clearValidationIssues: () => void;
  hydrate: (products: Product[]) => void;
}

function validateAndFixCart(items: CartItem[], products: Product[]): { items: CartItem[]; issues: CartValidationIssue[] } {
  console.log('🔍 VALIDATE: Starting validation with items:', items);
  const issues: CartValidationIssue[] = [];
  const validItems: CartItem[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    console.log(`  Checking item ${item.productId} (qty: ${item.quantity}), found product:`, product ? `${product.name} (stock: ${product.stock})` : 'NOT FOUND');

    if (!product) {
      issues.push({
        type: "removed",
        productId: item.productId,
        productName: "Unknown Product",
        message: "This product is no longer available and has been removed from your cart.",
      });
      console.log(`    ❌ Product not found - REMOVING from cart`);
      continue;
    }

    let newQuantity = item.quantity;
    let hasQuantityIssue = false;

    if (product.stock === 0) {
      issues.push({
        type: "out_of_stock",
        productId: item.productId,
        productName: product.name,
        message: `${product.name} is out of stock and has been removed from your cart.`,
        previousQuantity: item.quantity,
        newQuantity: 0,
      });
      console.log(`    ❌ Product out of stock (stock: ${product.stock}) - REMOVING from cart`);
      continue;
    }

    if (item.quantity > product.stock) {
      newQuantity = product.stock;
      hasQuantityIssue = true;
      console.log(`    ⚠️ Quantity ${item.quantity} > stock ${product.stock} - ADJUSTING to ${newQuantity}`);
    }

    if (item.quantity <= 0) {
      issues.push({
        type: "quantity_adjusted",
        productId: item.productId,
        productName: product.name,
        message: `${product.name} had an invalid quantity and has been removed from your cart.`,
        previousQuantity: item.quantity,
        newQuantity: 0,
      });
      console.log(`    ❌ Invalid quantity (${item.quantity}) - REMOVING from cart`);
      continue;
    }

    if (hasQuantityIssue) {
      issues.push({
        type: "quantity_adjusted",
        productId: item.productId,
        productName: product.name,
        message: `Only ${product.stock} of ${product.name} available. Quantity adjusted.`,
        previousQuantity: item.quantity,
        newQuantity,
      });
    }

    console.log(`    ✅ Keeping item with quantity: ${newQuantity}`);
    validItems.push({ ...item, quantity: newQuantity });
  }

  console.log('📊 VALIDATE: Final result - validItems:', validItems, 'issues:', issues);
  return { items: validItems, issues };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      validationIssues: [],

      addItem: (productId: string) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === productId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
              ),
            };
          }
          return { items: [...state.items, { productId, quantity: 1, addedAt: Date.now() }] };
        }),

      removeItem: (productId: string) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      updateQuantity: (productId: string, quantity: number) =>
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((i) => i.productId !== productId) };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId ? { ...i, quantity } : i
            ),
          };
        }),

      clearCart: () => set({ items: [], validationIssues: [] }),

      getItem: (productId: string) => get().items.find((i) => i.productId === productId),

      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getSubtotal: (products: Product[]) => {
        const items = get().items;
        return items.reduce((sum, item) => {
          const product = products.find((p) => p.id === item.productId);
          return sum + (product?.price ?? 0) * item.quantity;
        }, 0);
      },

      validateCart: (products: Product[]) => {
        const { items, issues } = validateAndFixCart(get().items, products);
        if (items.length !== get().items.length || issues.length > 0) {
          set({ items, validationIssues: issues });
        }
        return issues;
      },

      clearValidationIssues: () => set({ validationIssues: [] }),

      hydrate: (products: Product[]) => {
        console.log('🔄 HYDRATE: Before validation, cart items:', get().items);
        const { items, issues } = validateAndFixCart(get().items, products);
        console.log('✅ HYDRATE: After validation, fixed items:', items);
        console.log('⚠️ HYDRATE: Validation issues:', issues);
        set({ items, validationIssues: issues });
        console.log('💾 HYDRATE: Store updated. New cart state:', get().items);
      },
    }),
    {
      name: "freshcart-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.hydrate = (products: Product[]) => {
            const { items, issues } = validateAndFixCart(state.items, products);
            state.items = items;
            state.validationIssues = issues;
          };
        }
      },
    }
  )
);

export const useCartItemCount = () => useCartStore((state) => state.getTotalItems());
export const useCartValidationIssues = () => useCartStore((state) => state.validationIssues);
export const useClearValidationIssues = () => useCartStore((state) => state.clearValidationIssues);