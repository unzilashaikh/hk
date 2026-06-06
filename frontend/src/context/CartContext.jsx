import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'hkherb_cart';

const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i?.productId && Number(i.quantity) > 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((productId, quantity = 1) => {
    const qty = Math.max(1, Math.min(99, Number(quantity) || 1));
    setItems((prev) => {
      const idx = prev.findIndex((i) => String(i.productId) === String(productId));
      if (idx === -1) return [...prev, { productId, quantity: qty }];
      return prev.map((item, i) =>
        i === idx
          ? { ...item, quantity: Math.min(99, item.quantity + qty) }
          : item,
      );
    });
  }, []);

  const setQuantity = useCallback((productId, quantity) => {
    const qty = Math.max(1, Math.min(99, Number(quantity) || 1));
    setItems((prev) =>
      prev.map((item) =>
        String(item.productId) === String(productId) ? { ...item, quantity: qty } : item,
      ),
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => String(i.productId) !== String(productId)));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{ items, addItem, setQuantity, removeItem, clearCart, itemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
