import { createContext, useContext, useEffect, useState } from 'react';
import { MENU_ITEMS } from '../data/menuData';

const OrderContext = createContext(null);
const ORDERS_KEY = 'bf_demo_orders_v1';

const SEED_ORDER = {
  id: 'BF-1001',
  createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  statusIndex: 2,
  status: 'Out for Delivery',
  paymentStatus: 'Pending',
  estimatedTime: '25 min',
  isDemo: true,
  customer: {
    name: 'Demo Customer',
    email: 'demo@buttfoodies.pk',
    phone: '0300-0000000',
    address: 'Block B, Main Boulevard',
    city: 'Lahore',
  },
  paymentMethod: 'Cash on Delivery',
  items: [
    {
      id: MENU_ITEMS[0].id,
      name: MENU_ITEMS[0].name,
      price: MENU_ITEMS[0].price,
      quantity: 1,
      image: MENU_ITEMS[0].image,
    },
    {
      id: MENU_ITEMS[4].id,
      name: MENU_ITEMS[4].name,
      price: MENU_ITEMS[4].price,
      quantity: 1,
      image: MENU_ITEMS[4].image,
    },
  ],
  subtotal: MENU_ITEMS[0].price + MENU_ITEMS[4].price,
  deliveryFee: 150,
  discount: 0,
  total: MENU_ITEMS[0].price + MENU_ITEMS[4].price + 150,
};

export const ORDER_STEPS = [
  { key: 'Order Placed', desc: 'Pending confirmation' },
  { key: 'Preparing', desc: 'Fresh on the grill & fryer' },
  { key: 'Out for Delivery', desc: 'Rider heading to your door' },
  { key: 'Delivered', desc: 'Enjoy your meal!' },
];

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      return saved ? JSON.parse(saved) : [SEED_ORDER];
    } catch {
      return [SEED_ORDER];
    }
  });

  useEffect(() => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  const placeDemoOrder = ({ customer, paymentMethod, items, subtotal, deliveryFee, discount, total, instructions }) => {
    const id = `BF-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder = {
      id,
      createdAt: new Date().toISOString(),
      statusIndex: 0,
      status: ORDER_STEPS[0].key,
      paymentStatus: 'Pending',
      estimatedTime: '30–40 min',
      isDemo: true,
      customer,
      paymentMethod,
      instructions,
      items,
      subtotal,
      deliveryFee,
      discount,
      total,
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const getOrderById = (orderId) =>
    orders.find((o) => o.id.toLowerCase() === String(orderId || '').trim().toLowerCase());

  const advanceDemoStatus = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextIndex = Math.min(ORDER_STEPS.length - 1, o.statusIndex + 1);
        return {
          ...o,
          statusIndex: nextIndex,
          status: ORDER_STEPS[nextIndex].key,
          paymentStatus: nextIndex === ORDER_STEPS.length - 1 ? 'Paid' : o.paymentStatus || 'Pending',
        };
      })
    );
  };

  const updateOrderStatus = (orderId, statusKey) => {
    const idx = ORDER_STEPS.findIndex((s) => s.key === statusKey);
    if (idx === -1) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, statusIndex: idx, status: statusKey } : o
      )
    );
  };

  const updatePaymentStatus = (orderId, paymentStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus } : o))
    );
  };

  const updateEstimatedTime = (orderId, estimatedTime) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, estimatedTime } : o))
    );
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        placeDemoOrder,
        getOrderById,
        advanceDemoStatus,
        updateOrderStatus,
        updatePaymentStatus,
        updateEstimatedTime,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export const useOrders = () => useContext(OrderContext);