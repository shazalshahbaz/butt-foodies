import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Helper: calculate start/end dates from query filter
const resolveDateRange = (range = '30d', startDate, endDate) => {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  let start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (range === 'today') {
    return { start, end, label: 'Today' };
  }
  if (range === '7d') {
    start.setDate(start.getDate() - 6);
    return { start, end, label: 'Last 7 Days' };
  }
  if (range === 'custom' && startDate && endDate) {
    const customStart = new Date(startDate);
    const customEnd = new Date(endDate);
    if (!Number.isNaN(customStart.getTime()) && !Number.isNaN(customEnd.getTime())) {
      customStart.setHours(0, 0, 0, 0);
      customEnd.setHours(23, 59, 59, 999);
      return { start: customStart, end: customEnd, label: `${startDate} to ${endDate}` };
    }
  }
  // Default: last 30 days
  start.setDate(start.getDate() - 29);
  return { start, end, label: 'Last 30 Days' };
};

// Helper: check if an order qualifies for real revenue
const isRevenueOrder = (order) => {
  const status = String(order.status || '').toLowerCase();
  const paymentStatus = String(order.paymentStatus || '').toLowerCase();
  const paymentMethod = String(order.paymentMethod || 'COD').toUpperCase();

  if (['cancelled', 'rejected'].includes(status)) return false;
  if (['refunded', 'payment failed', 'failed'].includes(paymentStatus)) return false;
  if (paymentMethod !== 'COD' && paymentStatus === 'pending payment') return false;
  return true;
};

const getOrderTotal = (order) =>
  Number(order.grandTotal ?? order.total ?? order.totalAmount ?? 0) || 0;
const getOrderPhone = (order) =>
  String(order.customerPhone || order.customer?.phone || '').replace(/\D/g, '');

const getOrderEmail = (order) =>
  String(order.customerEmail || order.customer?.email || '').trim().toLowerCase();

const toDayKey = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// Safe CSV escaping (prevents comma/quote issues & Excel formula injection)
const csvEscape = (value) => {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

// @desc    Get full analytics & chart data from MongoDB
// @route   GET /api/analytics/dashboard
// @access  Private (Admin)
export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const { range = '30d', startDate, endDate } = req.query;
  const { start, end, label } = resolveDateRange(range, startDate, endDate);

  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const monthStart = new Date(now);
  monthStart.setDate(monthStart.getDate() - 29);
  monthStart.setHours(0, 0, 0, 0);

  const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [filteredOrders, recentSixMonthOrders, products, categories] = await Promise.all([
    Order.find({ createdAt: { $gte: start, $lte: end } }).sort({ createdAt: 1 }).lean(),
    Order.find({ createdAt: { $gte: sixMonthsStart, $lte: now } }).lean(),
    Product.find({ isActive: { $ne: false } }).select('name category price').lean(),
    Category.find().select('name').lean(),
  ]);

  // Build product -> category name map
  const categoryNameMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const productCategoryMap = new Map();
  const productStatsMap = new Map();

  products.forEach((p) => {
    const catName =
      typeof p.category === 'object' && p.category?.name
        ? p.category.name
        : categoryNameMap.get(String(p.category)) || 'Uncategorized';
    productCategoryMap.set(String(p._id), catName);
    productCategoryMap.set(p.name.toLowerCase(), catName);
    productStatsMap.set(p.name.toLowerCase(), {
      name: p.name,
      category: catName,
      quantity: 0,
      revenue: 0,
    });
  });

  // KPI calculations on filtered range
  let totalRevenue = 0;
  let revenueOrderCount = 0;
  let pendingOrders = 0;
  let cancelledOrders = 0;
  let refundedAmount = 0;
  let unpaidOnlineAmount = 0;
  let unpaidOnlineOrders = 0;

  const uniqueCustomers = new Set();
  const statusMap = new Map();
  const paymentMethodMap = new Map();
  const categoryStatsMap = new Map();
  const dailyMap = new Map();

  // Pre-fill daily buckets so line chart has continuous dates
  const dayDiff = Math.min(90, Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24))));
  if (dayDiff <= 90) {
    for (let i = 0; i <= dayDiff; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dailyMap.set(toDayKey(d), { date: toDayKey(d), revenue: 0, orders: 0 });
    }
  }

  filteredOrders.forEach((order) => {
    const amount = getOrderTotal(order);
    const status = order.status || 'Pending';
    const paymentStatus = String(order.paymentStatus || '').toLowerCase();
    const paymentMethod = String(order.paymentMethod || 'COD').toUpperCase();
    const dayKey = toDayKey(order.createdAt);

    // Distinct customer tracking
    const phone = getOrderPhone(order);
    const email = getOrderEmail(order);
    if (phone) uniqueCustomers.add(phone);
    else if (email) uniqueCustomers.add(email);

    // Status distribution
    statusMap.set(status, (statusMap.get(status) || 0) + 1);

    if (['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery'].includes(status)) {
      pendingOrders += 1;
    }
    if (['Cancelled', 'Rejected'].includes(status)) {
      cancelledOrders += 1;
    }
    if (paymentStatus === 'refunded') {
      refundedAmount += amount;
    }
    if (paymentMethod !== 'COD' && paymentStatus === 'pending payment') {
      unpaidOnlineOrders += 1;
      unpaidOnlineAmount += amount;
    }

    // Daily bucket
    if (!dailyMap.has(dayKey)) {
      dailyMap.set(dayKey, { date: dayKey, revenue: 0, orders: 0 });
    }
    const dayEntry = dailyMap.get(dayKey);
    dayEntry.orders += 1;

    // Revenue-qualifying orders only
    if (isRevenueOrder(order)) {
      totalRevenue += amount;
      revenueOrderCount += 1;
      dayEntry.revenue += amount;

      // Payment method breakdown
      if (!paymentMethodMap.has(paymentMethod)) {
        paymentMethodMap.set(paymentMethod, { method: paymentMethod, count: 0, revenue: 0 });
      }
      const pm = paymentMethodMap.get(paymentMethod);
      pm.count += 1;
      pm.revenue += amount;

      // Best/Least selling foods & category distribution
      (order.items || []).forEach((item) => {
        const name = item.name || 'Unknown Item';
        const qty = Number(item.quantity || 1);
const itemRev =
  Number(item.lineTotal ?? item.subtotal ?? Number(item.price || 0) * qty) || 0;        const key = name.toLowerCase();
        const catName =
          productCategoryMap.get(String(item.product || '')) ||
          productCategoryMap.get(key) ||
          'Uncategorized';

        if (!productStatsMap.has(key)) {
          productStatsMap.set(key, { name, category: catName, quantity: 0, revenue: 0 });
        }
        const ps = productStatsMap.get(key);
        ps.quantity += qty;
        ps.revenue += itemRev;

        if (!categoryStatsMap.has(catName)) {
          categoryStatsMap.set(catName, { name: catName, quantity: 0, revenue: 0 });
        }
        const cs = categoryStatsMap.get(catName);
        cs.quantity += qty;
        cs.revenue += itemRev;
      });
    }
  });

  // Daily / Weekly / Monthly rolling revenue (from 6-month snapshot)
  let dailyRevenue = 0;
  let weeklyRevenue = 0;
  let monthlyRevenue = 0;
  const monthlyMap = new Map();

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, {
      month: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
      revenue: 0,
      orders: 0,
    });
  }

  recentSixMonthOrders.forEach((order) => {
    const created = new Date(order.createdAt);
    const mKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
    if (monthlyMap.has(mKey)) {
      monthlyMap.get(mKey).orders += 1;
    }

    if (!isRevenueOrder(order)) return;
    const amount = getOrderTotal(order);

    if (created >= todayStart) dailyRevenue += amount;
    if (created >= weekStart) weeklyRevenue += amount;
    if (created >= monthStart) monthlyRevenue += amount;

    if (monthlyMap.has(mKey)) {
      monthlyMap.get(mKey).revenue += amount;
    }
  });

  const allProductsArr = Array.from(productStatsMap.values());
  const bestSellingFoods = [...allProductsArr]
    .filter((p) => p.quantity > 0)
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, 8);

  const leastSellingFoods = [...allProductsArr]
    .sort((a, b) => a.quantity - b.quantity || a.revenue - b.revenue)
    .slice(0, 8);

  const popularCategories = Array.from(categoryStatsMap.values()).sort(
    (a, b) => b.revenue - a.revenue || b.quantity - a.quantity
  );

  const paymentMethodBreakdown = Array.from(paymentMethodMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const orderStatusDistribution = Array.from(statusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  const averageOrderValue =
    revenueOrderCount > 0 ? Math.round(totalRevenue / revenueOrderCount) : 0;

  res.json({
    success: true,
    filter: {
      range,
      label,
      startDate: toDayKey(start),
      endDate: toDayKey(end),
    },
    summary: {
      totalRevenue: Math.round(totalRevenue),
      dailyRevenue: Math.round(dailyRevenue),
      weeklyRevenue: Math.round(weeklyRevenue),
      monthlyRevenue: Math.round(monthlyRevenue),
      totalOrders: filteredOrders.length,
      qualifyingOrders: revenueOrderCount,
      averageOrderValue,
      totalCustomers: uniqueCustomers.size,
      pendingOrders,
      cancelledOrders,
      refundedAmount: Math.round(refundedAmount),
      unpaidOnlineOrders,
      unpaidOnlineAmount: Math.round(unpaidOnlineAmount),
    },
    bestSellingFoods,
    leastSellingFoods,
    popularCategories,
    paymentMethodBreakdown,
    charts: {
      dailySales: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      monthlyRevenue: Array.from(monthlyMap.values()),
      categoryDistribution: popularCategories,
      orderStatusDistribution,
    },
  });
});

// @desc    Export orders report as CSV for selected date range
// @route   GET /api/analytics/export
// @access  Private (Admin)
export const exportOrdersCsv = asyncHandler(async (req, res) => {
  const { range = '30d', startDate, endDate } = req.query;
  const { start, end } = resolveDateRange(range, startDate, endDate);

  const orders = await Order.find({ createdAt: { $gte: start, $lte: end } })
    .sort({ createdAt: -1 })
    .lean();

  const headers = [
    'Order Number',
    'Date',
    'Customer Name',
    'Phone',
    'Email',
    'City',
    'Items',
    'Payment Method',
    'Payment Status',
    'Order Status',
    'Total (PKR)',
    'Included In Revenue',
  ];

  const rows = orders.map((o) => {
    const itemsText = (o.items || []).map((i) => `${i.quantity}x ${i.name}`).join('; ');
    return [
      o.orderNumber || o._id,
      new Date(o.createdAt).toLocaleString('en-PK'),
      o.customerName || o.customer?.name || '',
      o.customerPhone || o.customer?.phone || '',
      o.customerEmail || o.customer?.email || '',
      o.city || o.customer?.city || '',
      itemsText,
      o.paymentMethod || 'COD',
      o.paymentStatus || 'Pending',
      o.status || 'Pending',
      getOrderTotal(o),
      isRevenueOrder(o) ? 'Yes' : 'No',
    ]
      .map(csvEscape)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  const filename = `butt-foodies-report-${toDayKey(start)}-to-${toDayKey(end)}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csvContent);
});