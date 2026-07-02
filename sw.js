const CACHE_VERSION = 'v195-5-purchase-expense-warehouse-smooth';
const CACHE_NAME = 'cash-top-' + CACHE_VERSION;
const PRECACHE = [
  "./",
  "DATABASE_STRUCTURE.md",
  "README.md",
  "accounts.html",
  "admin.html",
  "analytics.html",
  "backup.html",
  "barcode-labels.html",
  "branches.html",
  "cashier.html",
  "categories.html",
  "coupons.html",
  "customers.html",
  "dashboard.html",
  "digital-menu.html",
  "employees.html",
  "expenses.html",
  "finance.html",
  "icon-192.png",
  "icon-512.png",
  "icon-64.png",
  "index.html",
  "inventory.html",
  "invoice-payment-settings.html",
  "invoice-view.html",
  "invoices.html",
  "login.html",
  "loyalty-points.html",
  "manufacturing.html",
  "menu-settings.html",
  "mobile-scanner.html",
  "notifications.html",
  "oscar-logo.png",
  "print-settings.html",
  "product-offers.html",
  "products.html",
  "purchase-data.html",
  "purchase-entry.html",
  "purchase-reference.html",
  "purchase-returns.html",
  "purchases.html",
  "representative-dashboard.html",
  "representatives.html",
  "settings.html",
  "shortcuts.html",
  "suppliers.html",
  "sync-loading.html",
  "tax-settings.html",
  "ui-upgrade-v193.css",
  "ui-upgrade-v193.js",
  "units.html",
  "vouchers.html",
  "warehouse.html",
  "waste.html",
  "workers.html",
  "READ_ME_V193_REBUILT_SIDEBAR_FLUSH_LAYOUT.txt",
  "READ_ME_V195_CAIRO_ICONS_TOAST_CLEANUP.txt",
  "READ_ME_V195_2_REQUESTED_FIXES.txt",
  "READ_ME_V195_3_POLISH_FIXES.txt",
  "READ_ME_V195_4_SMOOTH_SYNC_FIXES.txt",
  "READ_ME_V195_5_PURCHASE_EXPENSE_WAREHOUSE.txt",
  "app-version.json",
  "manifest.json",
  "sw.js"
];
function sameOriginUrl(url) { try { return new URL(url).origin === self.location.origin; } catch(e) { return false; } }
function isApi(url) {
  const u=String(url||'');
  return /vercel\.app\/api\/rtdb|firebaseio|googleapis|gstatic|firestore|cloudfunctions|googleusercontent|mongodb/i.test(u);
}
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE.map(u => new Request(u, {cache:'reload'})))).catch(()=>null));
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('cash-top-') && k!==CACHE_NAME).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
async function cacheFirst(req) {
  const cached = await caches.match(req, {ignoreSearch:true});
  if(cached) return cached;
  const res = await fetch(req);
  if(req.method==='GET' && res && res.ok && sameOriginUrl(req.url) && !isApi(req.url)) {
    const cache=await caches.open(CACHE_NAME);
    cache.put(req, res.clone()).catch(()=>null);
  }
  return res;
}
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET' || isApi(req.url)) return;
  const dest=req.destination;
  if(dest==='document' || dest==='script' || dest==='style' || dest==='image' || sameOriginUrl(req.url)) {
    event.respondWith(cacheFirst(req).catch(()=>caches.match(req, {ignoreSearch:true}).then(r=>r||caches.match('./'))));
  }
});
self.addEventListener('message', event => {
  const data=event.data||{};
  if(data.type==='CACHE_URLS' && Array.isArray(data.urls)) {
    event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(data.urls.filter(Boolean))).catch(()=>null));
  }
  if(data.type==='SKIP_WAITING') self.skipWaiting();
});
