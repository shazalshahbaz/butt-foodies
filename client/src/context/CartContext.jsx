import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { RESTAURANT_INFO } from '../data/menuData';

const CartContext = createContext(null);
const CART_KEY = 'bf_cart_v2';

const buildCartKey = (productId, sizeName = '', addOnNames = []) => {
  const sortedAddOns = [...addOnNames].sort().join(',');
  return `${productId}|${sizeName}|${sortedAddOns}`;
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount }

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1, options = {}) => {
    const qty = Math.min(50, Math.max(1, Number(quantity) || 1));
    const size = options.size || null; // { name, price }
    const addOns = options.addOns || []; // [{ name, price }]
    const sizeName = size?.name || '';
    const addOnNames = addOns.map((a) => a.name);
    const cartKey = buildCartKey(product.id, sizeName, addOnNames);

    const extraSize = Number(size?.price || 0);
    const extraAddOns = addOns.reduce((s, a) => s + Number(a.price || 0), 0);
    const unitPrice = Number(product.price) + extraSize + extraAddOns;

    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey
            ? { ...i, quantity: Math.min(50, i.quantity + qty) }
            : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          unitPrice,
          size,
          addOns,
          quantity: qty,
        },
      ];
    });
  };

  const updateQuantity = (cartKey, quantity) => {
    const qty = Number(quantity);
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.cartKey === cartKey ? { ...i, quantity: Math.min(50, qty) } : i
      )
    );
  };

  const removeItem = (cartKey) => {
    setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const summary = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const deliveryFee =
      subtotal === 0 || subtotal >= RESTAURANT_INFO.freeDeliveryAbove
        ? 0
        : RESTAURANT_INFO.deliveryFee;
    const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
    const total = Math.max(0, subtotal + deliveryFee - discount);
    return { subtotal, itemCount, deliveryFee, discount, total };
  }, [items, appliedCoupon]);

  return (
    <CartContext.Provider
      value={{
        items,
        appliedCoupon,
        setAppliedCoupon,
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