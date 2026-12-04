"use client";

import { createContext, useContext, useMemo, useState } from "react";

export type CartItem = { productId: string; slug: string; name: string; imageUrl: string; price: number; stock: number; quantity: number };
type CartContextValue = { items: CartItem[]; addItem: (item: Omit<CartItem, "quantity">) => void; setQuantity: (productId: string, quantity: number) => void; removeItem: (productId: string) => void; clear: () => void; count: number };
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const value = useMemo<CartContextValue>(() => ({
    items,
    addItem: (item) => setItems((current) => {
      const existing = current.find((entry) => entry.productId === item.productId);
      if (existing) return current.map((entry) => entry.productId === item.productId ? { ...entry, quantity: Math.min(entry.quantity + 1, item.stock) } : entry);
      return [...current, { ...item, quantity: 1 }];
    }),
    setQuantity: (productId, quantity) => setItems((current) => current.map((item) => item.productId === productId ? { ...item, quantity: Math.max(1, Math.min(Math.floor(quantity), item.stock)) } : item)),
    removeItem: (productId) => setItems((current) => current.filter((item) => item.productId !== productId)),
    clear: () => setItems([]),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
