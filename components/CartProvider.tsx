"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  stock: number;
  quantity: number;
};
type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  refreshError: boolean;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  refresh: () => void;
  count: number;
};
const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = "aurelia.cart.v1";

type PersistedLine = { productId: string; quantity: number };
function parseStoredCart(value: string | null): PersistedLine[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    const lines = new Map<string, number>();
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry.productId === "string" &&
        entry.productId.length > 0 &&
        entry.productId.length < 100 &&
        Number.isInteger(entry.quantity) &&
        entry.quantity > 0
      ) {
        lines.set(entry.productId, Math.min(10, entry.quantity));
      }
    }
    return [...lines.entries()]
      .slice(0, 50)
      .map(([productId, quantity]) => ({ productId, quantity }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const [refreshAttempt, setRefreshAttempt] = useState(0);
  const refresh = useCallback(() => {
    setRefreshError(false);
    setItems((current) =>
      current.map((item) => ({
        ...item,
        slug: "",
        name: "",
        imageUrl: "",
        price: 0,
        stock: 0,
      })),
    );
    setRefreshAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    let stored: PersistedLine[] = [];
    try {
      stored = parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
    } catch {
      // Browsers with storage disabled can still use an in-memory basket for this visit.
    }
    const restoredItems = stored.map(({ productId, quantity }) => ({
      productId,
      quantity,
      slug: "",
      name: "",
      imageUrl: "",
      price: 0,
      stock: 0,
    }));
    window.queueMicrotask(() => {
      setItems(restoredItems);
      setReady(true);
    });
  }, []);

  // Only IDs and quantities are persisted. Prices, availability and descriptions always come from PostgreSQL.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(
          items.map(({ productId, quantity }) => ({ productId, quantity })),
        ),
      );
    } catch {
      // The in-memory cart remains usable when local storage is unavailable.
    }
  }, [items, ready]);

  useEffect(() => {
    if (!ready) return;
    const unresolvedIds = items
      .filter((item) => !item.name)
      .map((item) => item.productId);
    if (unresolvedIds.length === 0) return;
    const controller = new AbortController();
    const ids = [...new Set(unresolvedIds)].slice(0, 50).join(",");
    fetch(`/api/products?ids=${encodeURIComponent(ids)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Products could not be refreshed.");
        return response.json() as Promise<{
          products: Array<{
            id: string;
            slug: string;
            name: string;
            imageUrl: string;
            price: string | number;
            inventory: { quantity: number; reserved: number } | null;
          }>;
        }>;
      })
      .then(({ products }) => {
        setRefreshError(false);
        const byId = new Map(products.map((product) => [product.id, product]));
        setItems((current) =>
          current.flatMap((item) => {
            if (item.name) return [item];
            const product = byId.get(item.productId);
            const stock = Math.max(
              0,
              (product?.inventory?.quantity ?? 0) -
                (product?.inventory?.reserved ?? 0),
            );
            if (!product || stock < 1) return [];
            return [
              {
                ...item,
                slug: product.slug,
                name: product.name,
                imageUrl: product.imageUrl,
                price: Number(product.price),
                stock,
                quantity: Math.min(item.quantity, stock, 10),
              },
            ];
          }),
        );
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setRefreshError(true);
      });
    return () => controller.abort();
  }, [items, ready, refreshAttempt]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      refreshError,
      addItem: (item) =>
        setItems((current) => {
          const existing = current.find(
            (entry) => entry.productId === item.productId,
          );
          if (existing)
            return current.map((entry) =>
              entry.productId === item.productId
                ? {
                    ...entry,
                    ...item,
                    quantity: Math.min(existing.quantity + 1, item.stock, 10),
                  }
                : entry,
            );
          if (current.length >= 50) return current;
          return [...current, { ...item, quantity: 1 }];
        }),
      setQuantity: (productId, quantity) =>
        setItems((current) =>
          current.map((item) =>
            item.productId === productId
              ? {
                  ...item,
                  quantity: Math.max(
                    1,
                    Math.min(Math.floor(quantity), item.stock, 10),
                  ),
                }
              : item,
          ),
        ),
      removeItem: (productId) =>
        setItems((current) =>
          current.filter((item) => item.productId !== productId),
        ),
      clear: () => setItems([]),
      refresh,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    [items, ready, refreshError, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
