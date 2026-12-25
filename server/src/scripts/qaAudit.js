const BASE = process.env.QA_BASE_URL || 'http://localhost:5000/api';

const results = [];
const record = (name, passed, detail) => {
  results.push({ name, status: passed ? 'PASS' : 'FAIL', detail });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name} — ${detail}`);
};

const req = async (path, options = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body, headers: res.headers };
};

const run = async () => {
  console.log(`\nRunning Butt Foodies QA & Security Audit against ${BASE}\n`);

  // 1. Health check & security headers
  try {
    const h = await req('/health');
    record('API Health Check', h.status === 200, `HTTP ${h.status}`);
    record(
      'Security Header: X-Content-Type-Options',
      h.headers.get('x-content-type-options') === 'nosniff',
      h.headers.get('x-content-type-options') || 'missing'
    );
    record(
      'Security Header: X-Powered-By hidden',
      !h.headers.get('x-powered-by'),
      h.headers.get('x-powered-by') ? `exposed: ${h.headers.get('x-powered-by')}` : 'hidden'
    );
  } catch (err) {
    record('API Health Check', false, `Server unreachable: ${err.message}`);
    process.exit(1);
  }

  // 2. Public Catalog
  const cats = await req('/categories');
  record('GET /categories', cats.status === 200, `HTTP ${cats.status}`);

  const prods = await req('/products');
  record('GET /products', prods.status === 200, `HTTP ${prods.status}`);

  // 3. Admin Route Auth Protection (must reject unauthenticated requests)
  const unauthAnalytics = await req('/analytics/dashboard');
  record(
    'Auth Guard: GET /analytics/dashboard (no token)',
    unauthAnalytics.status === 401,
    `HTTP ${unauthAnalytics.status} (expected 401)`
  );

  const unauthOrders = await req('/orders');
  record(
    'Auth Guard: GET /orders (no token)',
    unauthOrders.status === 401,
    `HTTP ${unauthOrders.status} (expected 401)`
  );

  const unauthExport = await req('/analytics/export');
  record(
    'Auth Guard: GET /analytics/export (no token)',
    unauthExport.status === 401,
    `HTTP ${unauthExport.status} (expected 401)`
  );

  // 4. Invalid Login Rejected
  const badLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@buttfoodies.pk', password: 'WrongPassword123!' }),
  });
  record(
    'Auth: Wrong password rejected',
    badLogin.status === 401 || badLogin.status === 400,
    `HTTP ${badLogin.status} (expected 401/400)`
  );

  // 5. Server-side Order Validation (fake product ID must fail)
  const badOrder = await req('/orders', {
    method: 'POST',
    body: JSON.stringify({
      customerName: 'QA Test',
      customerPhone: '03001234567',
      address: 'Test Street',
      city: 'Lahore',
      paymentMethod: 'COD',
      items: [{ productId: 'bf-02', quantity: 1 }],
    }),
  });
  record(
    'Order Validation: Fake product ID rejected',
    badOrder.status === 400 || badOrder.status === 404,
    `HTTP ${badOrder.status} (expected 400/404)`
  );

  // 6. Order Tracking Privacy Check (non-existent order returns 404)
  const missingTrack = await req('/orders/track/BF-000000-00');
  record(
    'Order Tracking: Unknown order returns 404',
    missingTrack.status === 404,
    `HTTP ${missingTrack.status} (expected 404)`
  );

  // 7. Payment Methods Check
  const payMethods = await req('/payments/methods');
  record(
    'GET /payments/methods',
    payMethods.status === 200,
    `HTTP ${payMethods.status}`
  );

  // 8. Optional Authenticated Admin Check (only if QA_ADMIN_EMAIL & QA_ADMIN_PASS provided)
  if (process.env.QA_ADMIN_EMAIL && process.env.QA_ADMIN_PASS) {
    const login = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: process.env.QA_ADMIN_EMAIL,
        password: process.env.QA_ADMIN_PASS,
      }),
    });
    const token = login.body?.token || login.body?.data?.token;
    record('Admin Login (env credentials)', login.status === 200 && Boolean(token), `HTTP ${login.status}`);

    if (token) {
      const authHeaders = { Authorization: `Bearer ${token}` };
      const dash = await req('/analytics/dashboard?range=30d', { headers: authHeaders });
      record('Admin Analytics (with JWT)', dash.status === 200, `HTTP ${dash.status}`);
    }
  } else {
    console.log('[SKIP] Admin JWT tests — set QA_ADMIN_EMAIL and QA_ADMIN_PASS to include.');
  }

  // Summary
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  console.log(`\nSummary: ${passed} PASS, ${failed} FAIL (Total: ${results.length})\n`);
};

run().catch((err) => {
  console.error('QA Audit crashed:', err.message);
  process.exit(1);
});