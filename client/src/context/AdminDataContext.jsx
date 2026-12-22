import { createContext, useContext, useEffect, useState } from 'react';
import { CATEGORIES, MENU_ITEMS, RESTAURANT_INFO } from '../data/menuData';

const AdminDataContext = createContext(null);

const KEYS = {
  products: 'bf_admin_products_v1',
  categories: 'bf_admin_categories_v1',
  coupons: 'bf_admin_coupons_v1',
  banners: 'bf_admin_banners_v1',
  settings: 'bf_admin_settings_v1',
};

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const DEFAULT_PRODUCTS = MENU_ITEMS.map((item) => ({
  ...item,
  images: [item.image],
  available: true,
  featured: Boolean(item.isPopular || item.isBestSeller),
}));

const DEFAULT_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
  ...c,
  image: DEFAULT_PRODUCTS.find((p) => p.category === c.id)?.image || '',
}));

const DEFAULT_COUPONS = [
  { id: 'c-1', code: 'BUTT10', discountPercent: 10, minOrder: 500, active: true },
  { id: 'c-2', code: 'FEAST15', discountPercent: 15, minOrder: 2500, active: false },
];

const DEFAULT_BANNERS = [
  {
    id: 'b-1',
    title: 'Weekend Family Feast — Save 20%',
    subtitle: '2 Double Smash, 2 Zingers, 8 Wings & Large Loaded Fries',
    active: true,
  },
];

const DEFAULT_SETTINGS = {
  name: RESTAURANT_INFO.name,
  tagline: RESTAURANT_INFO.tagline,
  logo: '',
  phone: RESTAURANT_INFO.phone,
  email: RESTAURANT_INFO.email,
  address: RESTAURANT_INFO.address,
  monThuHours: '12:00 PM – 12:00 AM',
  friSunHours: '1:00 PM – 2:00 AM',
  deliveryFee: RESTAURANT_INFO.deliveryFee,
  freeDeliveryAbove: RESTAURANT_INFO.freeDeliveryAbove,
};

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function AdminDataProvider({ children }) {
  const [products, setProducts] = useState(() => readStorage(KEYS.products, DEFAULT_PRODUCTS));
  const [categories, setCategories] = useState(() => readStorage(KEYS.categories, DEFAULT_CATEGORIES));
  const [coupons, setCoupons] = useState(() => readStorage(KEYS.coupons, DEFAULT_COUPONS));
  const [banners, setBanners] = useState(() => readStorage(KEYS.banners, DEFAULT_BANNERS));
  const [settings, setSettings] = useState(() => readStorage(KEYS.settings, DEFAULT_SETTINGS));

  useEffect(() => localStorage.setItem(KEYS.products, JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem(KEYS.categories, JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem(KEYS.coupons, JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem(KEYS.banners, JSON.stringify(banners)), [banners]);
  useEffect(() => localStorage.setItem(KEYS.settings, JSON.stringify(settings)), [settings]);

  // Product CRUD
  const addProduct = (data) => {
    const images = data.images?.length ? data.images : [data.image || ''];
    const newItem = {
      ...data,
      id: `bf-${Date.now()}`,
      slug: slugify(data.name) || `item-${Date.now()}`,
      image: images[0] || '',
      images,
      price: Number(data.price) || 0,
      originalPrice: data.originalPrice ? Number(data.originalPrice) : null,
      rating: 4.8,
      reviewsCount: 0,
      available: data.available ?? true,
      featured: data.featured ?? false,
      tags: data.tags || [],
    };
    setProducts((prev) => [newItem, ...prev]);
  };

  const updateProduct = (id, data) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const images = data.images?.length ? data.images : p.images || [p.image];
        return {
          ...p,
          ...data,
          slug: data.name ? slugify(data.name) : p.slug,
          images,
          image: images[0] || p.image,
          price: data.price !== undefined ? Number(data.price) : p.price,
          originalPrice:
            data.originalPrice === '' || data.originalPrice === null
              ? null
              : data.originalPrice !== undefined
                ? Number(data.originalPrice)
                : p.originalPrice,
        };
      })
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // Category CRUD
  const addCategory = (data) => {
    const id = slugify(data.name) || `cat-${Date.now()}`;
    setCategories((prev) => [...prev, { id, name: data.name, description: data.description || '', image: data.image || '' }]);
  };

  const updateCategory = (id, data) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // Coupon CRUD
  const addCoupon = (data) => {
    setCoupons((prev) => [
      { id: `c-${Date.now()}`, code: data.code.toUpperCase(), discountPercent: Number(data.discountPercent), minOrder: Number(data.minOrder || 0), active: true },
      ...prev,
    ]);
  };

  const toggleCoupon = (id) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  const deleteCoupon = (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  // Banner CRUD
  const addBanner = (data) => {
    setBanners((prev) => [{ id: `b-${Date.now()}`, ...data, active: true }, ...prev]);
  };

  const toggleBanner = (id) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b)));
  };

  const deleteBanner = (id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  const updateSettings = (data) => {
    setSettings((prev) => ({
      ...prev,
      ...data,
      deliveryFee: Number(data.deliveryFee ?? prev.deliveryFee),
      freeDeliveryAbove: Number(data.freeDeliveryAbove ?? prev.freeDeliveryAbove),
    }));
  };

  return (
    <AdminDataContext.Provider
      value={{
        products,
        categories,
        coupons,
        banners,
        settings,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        addBanner,
        toggleBanner,
        deleteBanner,
        updateSettings,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export const useAdminData = () => useContext(AdminDataContext);