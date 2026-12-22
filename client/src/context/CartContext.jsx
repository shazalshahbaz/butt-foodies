import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { RESTAURANT_INFO } from '../data/menuData';

const CartContext = createContext(null);
const CART_KEY = 'bf_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState('');

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1, notes = '') => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, quantity: i.quantity + quantity, notes: notes || i.notes }
            : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          quantity,
          notes,
        },
      ];
    });
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode('');
  };

  const summary = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const deliveryFee =
      subtotal === 0 || subtotal >= RESTAURANT_INFO.freeDeliveryAbove
        ? 0
        : RESTAURANT_INFO.deliveryFee;
    const discount = promoCode.trim().toUpperCase() === 'BUTT10' ? Math.round(subtotal * 0.1) : 0;
    const total = Math.max(0, subtotal + deliveryFee - discount);
    return { subtotal, itemCount, deliveryFee, discount, total };
  }, [items, promoCode]);

  return (
    <CartContext.Provider
      value={{
        items,
        promoCode,
        setPromoCode,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);