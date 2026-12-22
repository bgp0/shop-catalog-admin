'use strict';

/* ============================================================
   Northwind Goods — catalogue, cart, checkout & admin panel
   Vanilla JS, zero dependencies. State persists in localStorage.
   ============================================================ */

var ADMIN_PIN = '1234'; // Demo only: client-side check, not real security.
var FREE_DELIVERY_THRESHOLD = 1500;
var DELIVERY_FEE = 60;
var CATEGORIES = ['Home', 'Kitchen', 'Fitness', 'Tech'];

var LS_PRODUCTS = 'northwind_products_v1';
var LS_CART = 'northwind_cart_v1';
var LS_ORDERS = 'northwind_orders_v1';
var SS_ADMIN = 'northwind_admin_v1';

/* ---------- Seed catalogue (fictional) ---------- */
var SEED_PRODUCTS = [
  { id: 'p-lamp', name: 'Ceramic Table Lamp', category: 'Home', price: 845, stock: 18, rating: 4.7, icon: 'lamp', hue: 32,
    description: 'Hand-glazed stoneware base with a linen shade and warm 2700K bulb included. A soft pool of light for desks, bedsides and reading corners.' },
  { id: 'p-throw', name: 'Woven Cotton Throw', category: 'Home', price: 620, stock: 26, rating: 4.6, icon: 'throw', hue: 84,
    description: 'Chunky-weave cotton throw (130 x 180 cm) in undyed ecru with hand-knotted fringe. Breathable in summer, cosy layered in winter.' },
  { id: 'p-baskets', name: 'Seagrass Storage Baskets (Set of 3)', category: 'Home', price: 480, stock: 9, rating: 4.5, icon: 'basket', hue: 44,
    description: 'Three nesting hand-woven seagrass baskets with cotton liners for blankets, toys, cables and everything that usually lives on the floor.' },
  { id: 'p-skillet', name: 'Cast Iron Skillet 26 cm', category: 'Kitchen', price: 1150, stock: 14, rating: 4.9, icon: 'skillet', hue: 18,
    description: 'Pre-seasoned cast iron skillet with pour spouts and a helper handle. Sears, bakes and goes straight from hob to oven to table.' },
  { id: 'p-dinner', name: 'Stoneware Dinner Set (16 pc)', category: 'Kitchen', price: 1890, stock: 7, rating: 4.8, icon: 'plate', hue: 200,
    description: 'Service for four in matte speckled stoneware: dinner plates, side plates, bowls and mugs. Dishwasher, microwave and oven safe.' },
  { id: 'p-kettle', name: 'Gooseneck Pour-Over Kettle', category: 'Kitchen', price: 975, stock: 21, rating: 4.7, icon: 'kettle', hue: 210,
    description: '900 ml stainless kettle with a precision gooseneck spout and counterbalanced handle for slow, controlled pours over coffee or tea.' },
  { id: 'p-bands', name: 'Resistance Bands (Set of 5)', category: 'Fitness', price: 340, stock: 42, rating: 4.4, icon: 'band', hue: 140,
    description: 'Five loop bands from light to extra-heavy with a carry pouch and exercise guide. Joint-friendly strength work anywhere, no gym required.' },
  { id: 'p-mat', name: 'Cork Yoga Mat 6 mm', category: 'Fitness', price: 790, stock: 16, rating: 4.6, icon: 'mat', hue: 96,
    description: 'Natural cork surface over recycled rubber: grippy when damp, kind to knees, and it rolls up with the included cotton strap.' },
  { id: 'p-bottle', name: 'Insulated Steel Bottle 1 L', category: 'Fitness', price: 425, stock: 35, rating: 4.5, icon: 'bottle', hue: 174,
    description: 'Double-wall vacuum insulation keeps drinks cold for 24 hours or hot for 12. Leak-proof cap, fits standard cup holders.' },
  { id: 'p-speaker', name: 'Portable Bluetooth Speaker', category: 'Tech', price: 1450, stock: 12, rating: 4.6, icon: 'speaker', hue: 262,
    description: 'Room-filling 20 W sound, 18 hours of playtime, IPX6 splash resistance and a fabric finish that suits a shelf as well as a picnic.' },
  { id: 'p-hub', name: 'USB-C Hub (7-in-1)', category: 'Tech', price: 890, stock: 28, rating: 4.5, icon: 'hub', hue: 222,
    description: 'HDMI 4K, two USB-A, USB-C power delivery, SD and microSD in an aluminium shell. One cable turns a laptop into a full desk setup.' },
  { id: 'p-keyboard', name: 'Wireless Mechanical Keyboard', category: 'Tech', price: 2100, stock: 5, rating: 4.8, icon: 'keyboard', hue: 280,
    description: 'Hot-swappable tactile switches, PBT keycaps, Bluetooth + 2.4 GHz + USB-C, and a 4000 mAh battery. Quiet enough for shared spaces.' }
];

/* ---------- Illustrated SVG visuals (no external images) ---------- */
var ICONS = {
  lamp: '<path d="M32 14h36l8 30H24z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M50 44v34M34 86h32" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  throw: '<rect x="20" y="18" width="60" height="56" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 34h60M20 50h60M36 18v56M54 18v56" stroke="currentColor" stroke-width="3"/><path d="M28 74v10M44 74v10M60 74v10M74 74v10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  basket: '<path d="M18 38h64l-7 44H25z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M34 38c0-14 32-14 32 0M24 54h52M27 68h46" fill="none" stroke="currentColor" stroke-width="3"/>',
  skillet: '<circle cx="42" cy="54" r="30" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="42" cy="54" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M64 36l24-16" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  plate: '<circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="50" r="4" fill="currentColor"/>',
  kettle: '<path d="M34 84V48c0-12 8-18 18-18h6c10 0 16 6 16 16v38z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M34 58L16 44M74 52c10 2 12 14 4 22M44 30V20h18v10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  band: '<ellipse cx="50" cy="50" rx="34" ry="24" fill="none" stroke="currentColor" stroke-width="5"/><ellipse cx="50" cy="50" rx="20" ry="12" fill="none" stroke="currentColor" stroke-width="4"/>',
  mat: '<rect x="16" y="30" width="68" height="40" rx="20" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="34" cy="50" r="10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 42h20M52 58h20" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  bottle: '<path d="M42 14h16v10l6 8v46a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V32l6-8z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M36 52h28M42 24h16" stroke="currentColor" stroke-width="3"/>',
  speaker: '<rect x="28" y="14" width="44" height="72" rx="10" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="62" r="13" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="34" r="6" fill="none" stroke="currentColor" stroke-width="3"/>',
  hub: '<rect x="14" y="38" width="60" height="26" rx="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M74 51h12M26 51h10M44 51h10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="51" r="3" fill="currentColor"/>',
  keyboard: '<rect x="12" y="30" width="76" height="40" rx="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 42h8M36 42h8M50 42h8M64 42h8M22 56h14M42 56h24M72 56h6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  box: '<path d="M50 14l34 18v36L50 86 16 68V32z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M16 32l34 18 34-18M50 50v36" fill="none" stroke="currentColor" stroke-width="3"/>'
};

function iconSvg(name) {
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + (ICONS[name] || ICONS.box) + '</svg>';
}
function visualStyle(product) {
  var hue = typeof product.hue === 'number' ? product.hue : 32;
  return 'background:linear-gradient(140deg,hsl(' + hue + ',55%,42%),hsl(' + ((hue + 38) % 360) + ',60%,26%))';
}
function visualHtml(product) {
  if (product.image) {
    return '<img src="' + escapeAttr(product.image) + '" alt="' + escapeAttr(product.name) + '">';
  }
  return iconSvg(product.icon);
}

/* ---------- Helpers ---------- */
function $(id) { return document.getElementById(id); }
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escapeAttr(value) { return escapeHtml(value); }
function money(amount) {
  return 'EGP ' + Number(amount || 0).toLocaleString('en-EG', { maximumFractionDigits: 0 });
}
function stars(rating) {
  var full = Math.round(rating);
  var out = '';
  for (var i = 1; i <= 5; i++) out += i <= full ? '★' : '☆';
  return out;
}
function uid(prefix) {
  return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}
function loadJson(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    if (!raw) return fallback;
    var parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (e) { return fallback; }
}
function saveJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}
var toastTimer = null;
function toast(message) {
  var el = $('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
}

/* ---------- State ---------- */
var products = loadJson(LS_PRODUCTS, null);
if (!Array.isArray(products) || !products.length) {
  products = SEED_PRODUCTS.slice();
  saveJson(LS_PRODUCTS, products);
}
var cart = loadJson(LS_CART, {});           // { productId: quantity }
if (!cart || typeof cart !== 'object' || Array.isArray(cart)) cart = {};
var orders = loadJson(LS_ORDERS, []);       // newest first
if (!Array.isArray(orders)) orders = [];
var isAdmin = false;
try { isAdmin = sessionStorage.getItem(SS_ADMIN) === '1'; } catch (e) { isAdmin = false; }

var activeCategory = 'All';
var detailProductId = null;
var pendingImage = null; // data URL or URL chosen in the admin form

function productById(id) {
  for (var i = 0; i < products.length; i++) if (products[i].id === id) return products[i];
  return null;
}
function persistProducts() {
  if (!saveJson(LS_PRODUCTS, products)) {
    toast('Storage is full — try smaller product images.');
    return false;
  }
  return true;
}
function persistCart() { saveJson(LS_CART, cart); }
function persistOrders() { saveJson(LS_ORDERS, orders); }

/* ---------- Views ---------- */
function showView(name) {
  ['shop', 'orders', 'admin'].forEach(function (view) {
    $('view-' + view).hidden = view !== name;
  });
  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.classList.toggle('is-active', btn.getAttribute('data-view') === name);
  });
  if (name === 'orders') renderOrders();
  if (name === 'admin') renderAdmin();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Catalogue ---------- */
function stockBadge(product) {
  if (product.stock <= 0) return '<span class="stock-badge out">Out of stock</span>';
  if (product.stock <= 8) return '<span class="stock-badge low">Only ' + product.stock + ' left</span>';
  return '<span class="stock-badge">In stock</span>';
}
function filteredProducts() {
  var query = $('searchInput').value.trim().toLowerCase();
  var sort = $('sortSelect').value;
  var list = products.filter(function (p) {
    if (activeCategory !== 'All' && p.category !== activeCategory) return false;
    if (!query) return true;
    return (p.name + ' ' + p.description + ' ' + p.category).toLowerCase().indexOf(query) !== -1;
  });
  if (sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
  else if (sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
  else if (sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  else if (sort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });
  return list;
}
function renderChips() {
  var names = ['All'].concat(CATEGORIES);
  $('chipRow').innerHTML = names.map(function (name) {
    return '<button type="button" class="chip' + (name === activeCategory ? ' is-active' : '') +
      '" data-category="' + name + '" aria-pressed="' + (name === activeCategory) + '">' +
      (name === 'All' ? 'All products' : name) + '</button>';
  }).join('');
}
function renderCatalogue() {
  renderChips();
  var list = filteredProducts();
  $('statProducts').textContent = products.length;
  $('resultLine').textContent = 'Showing ' + list.length + ' of ' + products.length + ' products' +
    (activeCategory !== 'All' ? ' in ' + activeCategory : '') + '.';
  $('emptyState').hidden = list.length > 0;
  $('productGrid').innerHTML = list.map(function (p) {
    var out = p.stock <= 0;
    return '<article class="card">' +
      '<div class="card-visual" style="' + (p.image ? '' : visualStyle(p)) + '">' + visualHtml(p) + stockBadge(p) + '</div>' +
      '<div class="card-body">' +
        '<p class="card-cat">' + escapeHtml(p.category) + '</p>' +
        '<h3>' + escapeHtml(p.name) + '</h3>' +
        '<p class="rating"><span class="stars" aria-hidden="true">' + stars(p.rating) + '</span> ' +
          '<span class="rating-num">' + Number(p.rating).toFixed(1) + ' / 5</span></p>' +
        '<p class="card-desc">' + escapeHtml(p.description) + '</p>' +
        '<div class="card-foot"><span class="price">' + money(p.price) + '</span>' +
          '<span class="hint">' + (out ? 'Unavailable' : p.stock + ' in stock') + '</span></div>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn btn-ghost" data-action="details" data-id="' + p.id + '">Details</button>' +
          '<button type="button" class="btn btn-primary" data-action="add" data-id="' + p.id + '"' + (out ? ' disabled' : '') + '>' +
            (out ? 'Out of stock' : 'Add to cart') + '</button>' +
        '</div>' +
      '</div></article>';
  }).join('');
}

/* ---------- Product detail ---------- */
function openDetail(id) {
  var p = productById(id);
  if (!p) return;
  detailProductId = id;
  var visual = $('detailVisual');
  visual.innerHTML = visualHtml(p);
  visual.setAttribute('style', p.image ? '' : visualStyle(p));
  $('detailCategory').textContent = p.category;
  $('detailName').textContent = p.name;
  $('detailRating').innerHTML = '<span class="stars" aria-hidden="true">' + stars(p.rating) + '</span> ' +
    '<span class="rating-num">' + Number(p.rating).toFixed(1) + ' / 5</span>';
  $('detailDescription').textContent = p.description;
  $('detailStock').textContent = p.stock > 0 ? p.stock + ' in stock — ready to ship' : 'Currently out of stock';
  $('detailPrice').textContent = money(p.price);
  $('detailQty').value = 1;
  $('detailQty').max = Math.max(p.stock, 1);
  $('detailAddBtn').disabled = p.stock <= 0;
  $('detailAddBtn').textContent = p.stock <= 0 ? 'Out of stock' : 'Add to cart';
  $('detailBackdrop').hidden = false;
  $('closeDetailBtn').focus();
}
function closeDetail() { $('detailBackdrop').hidden = true; detailProductId = null; }

/* ---------- Cart ---------- */
function cartCount() {
  return Object.keys(cart).reduce(function (sum, id) { return sum + cart[id]; }, 0);
}
function cartSubtotal() {
  return Object.keys(cart).reduce(function (sum, id) {
    var p = productById(id);
    return p ? sum + p.price * cart[id] : sum;
  }, 0);
}
function addToCart(id, quantity) {
  var p = productById(id);
  if (!p || p.stock <= 0) return;
  var next = (cart[id] || 0) + quantity;
  if (next > p.stock) {
    next = p.stock;
    toast('Only ' + p.stock + ' in stock — cart set to the maximum available.');
  } else {
    toast(p.name + ' added to cart.');
  }
  cart[id] = next;
  persistCart();
  renderCart();
}
function renderCart() {
  var count = cartCount();
  $('cartCount').textContent = count;
  var ids = Object.keys(cart).filter(function (id) { return productById(id) && cart[id] > 0; });
  // Drop stale ids (product deleted by admin) so totals stay honest.
  Object.keys(cart).forEach(function (id) { if (ids.indexOf(id) === -1) delete cart[id]; });
  $('cartEmpty').hidden = ids.length > 0;
  $('cartSummary').hidden = ids.length === 0;
  $('cartItems').innerHTML = ids.map(function (id) {
    var p = productById(id);
    return '<div class="cart-item">' +
      '<div class="cart-thumb" style="' + (p.image ? '' : visualStyle(p)) + '">' + visualHtml(p) + '</div>' +
      '<div><h3>' + escapeHtml(p.name) + '</h3>' +
        '<p class="unit">' + money(p.price) + ' each</p>' +
        '<div class="qty-control" aria-label="Quantity for ' + escapeAttr(p.name) + '">' +
          '<button type="button" data-cart="minus" data-id="' + id + '" aria-label="Decrease quantity">−</button>' +
          '<span>' + cart[id] + '</span>' +
          '<button type="button" data-cart="plus" data-id="' + id + '" aria-label="Increase quantity">+</button>' +
        '</div> ' +
        '<button type="button" class="remove-btn" data-cart="remove" data-id="' + id + '">Remove</button>' +
      '</div>' +
      '<strong>' + money(p.price * cart[id]) + '</strong>' +
    '</div>';
  }).join('');
  var subtotal = cartSubtotal();
  var delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  $('cartSubtotal').textContent = money(subtotal);
  $('cartDelivery').textContent = delivery === 0 ? 'Free' : money(delivery);
  $('cartTotal').textContent = money(subtotal + delivery);
}
function openCart() {
  renderCart();
  $('cartOverlay').hidden = false;
  $('cartDrawer').hidden = false;
  $('closeCartBtn').focus();
}
function closeCart() {
  $('cartOverlay').hidden = true;
  $('cartDrawer').hidden = true;
}

/* ---------- Checkout & orders ---------- */
function placeOrder(event) {
  event.preventDefault();
  var name = $('coName').value.trim();
  var phone = $('coPhone').value.trim();
  var address = $('coAddress').value.trim();
  var error = $('checkoutError');
  if (!name || !phone || !address) {
    error.textContent = 'Please fill in your name, phone and delivery address.';
    error.hidden = false;
    return;
  }
  if (phone.replace(/\D/g, '').length < 10) {
    error.textContent = 'Please enter a valid phone number (at least 10 digits).';
    error.hidden = false;
    return;
  }
  var ids = Object.keys(cart).filter(function (id) { return productById(id); });
  if (!ids.length) {
    error.textContent = 'Your cart is empty.';
    error.hidden = false;
    return;
  }
  error.hidden = true;
  var lines = ids.map(function (id) {
    var p = productById(id);
    return { id: id, name: p.name, price: p.price, quantity: cart[id] };
  });
  var subtotal = cartSubtotal();
  var delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  var order = {
    ref: 'NW-' + Date.now().toString(36).toUpperCase().slice(-6),
    date: new Date().toISOString(),
    customer: { name: name, phone: phone, address: address },
    payment: $('coPayment').value,
    lines: lines,
    subtotal: subtotal,
    delivery: delivery,
    total: subtotal + delivery,
    status: 'Pending'
  };
  // Reduce stock to match the order.
  lines.forEach(function (line) {
    var p = productById(line.id);
    if (p) p.stock = Math.max(0, p.stock - line.quantity);
  });
  orders.unshift(order);
  cart = {};
  persistProducts(); persistCart(); persistOrders();
  renderCatalogue(); renderCart(); renderOrdersBadge();
  closeCart();
  $('confirmText').innerHTML = 'Thank you, ' + escapeHtml(name) + '. Your order reference is <strong>' +
    escapeHtml(order.ref) + '</strong> and the total is <strong>' + money(order.total) + '</strong> (' +
    escapeHtml(order.payment.toLowerCase()) + '). We saved it under My orders.';
  $('confirmBackdrop').hidden = false;
  $('confirmCloseBtn').focus();
  event.target.reset();
}
function orderCardHtml(order, adminMode) {
  var lines = order.lines.map(function (line) {
    return '<li><span>' + escapeHtml(line.name) + ' &times; ' + line.quantity + '</span><span>' +
      money(line.price * line.quantity) + '</span></li>';
  }).join('');
  var when = new Date(order.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  return '<article class="order-card">' +
    '<div class="order-head"><div><span class="order-ref">' + escapeHtml(order.ref) + '</span>' +
      '<div class="order-meta">' + when + ' &middot; ' + escapeHtml(order.payment) + '</div></div>' +
      '<span class="status status-' + order.status.toLowerCase() + '">' + escapeHtml(order.status) + '</span></div>' +
    '<ul class="order-lines">' + lines + '</ul>' +
    '<p class="order-meta">Delivery: ' + (order.delivery === 0 ? 'Free' : money(order.delivery)) +
      ' &middot; <span class="order-total">Total ' + money(order.total) + '</span></p>' +
    (adminMode
      ? '<p class="order-meta">' + escapeHtml(order.customer.name) + ' &middot; ' + escapeHtml(order.customer.phone) +
        '<br>' + escapeHtml(order.customer.address) + '</p>' +
        (order.status === 'Pending'
          ? '<button type="button" class="btn btn-primary btn-small" data-fulfil="' + escapeAttr(order.ref) + '">Mark fulfilled</button>'
          : '')
      : '<p class="order-meta">Deliver to: ' + escapeHtml(order.customer.address) + '</p>') +
  '</article>';
}
function renderOrders() {
  $('ordersEmpty').hidden = orders.length > 0;
  $('ordersList').innerHTML = orders.map(function (o) { return orderCardHtml(o, false); }).join('');
  renderOrdersBadge();
}
function renderOrdersBadge() {
  var badge = $('ordersCount');
  badge.textContent = orders.length;
  badge.hidden = orders.length === 0;
}

/* ---------- Admin ---------- */
function renderAdmin() {
  $('adminLogin').hidden = isAdmin;
  $('adminPanel').hidden = !isAdmin;
  if (!isAdmin) return;
  var lowStock = products.filter(function (p) { return p.stock <= 8; }).length;
  var pending = orders.filter(function (o) { return o.status === 'Pending'; }).length;
  var revenue = orders.reduce(function (sum, o) { return sum + o.total; }, 0);
  $('adminStats').innerHTML =
    '<div class="stat"><strong>' + products.length + '</strong><span>Products</span></div>' +
    '<div class="stat"><strong>' + lowStock + '</strong><span>Low / out of stock</span></div>' +
    '<div class="stat"><strong>' + pending + '</strong><span>Pending orders</span></div>' +
    '<div class="stat"><strong>' + money(revenue) + '</strong><span>Order value</span></div>';
  $('adminProductCount').textContent = products.length;
  $('adminProductList').innerHTML = products.map(function (p) {
    return '<div class="admin-item">' +
      '<div class="admin-thumb" style="' + (p.image ? '' : visualStyle(p)) + '">' + visualHtml(p) + '</div>' +
      '<div><h3>' + escapeHtml(p.name) + '</h3>' +
        '<p>' + escapeHtml(p.category) + ' &middot; ' + money(p.price) + ' &middot; stock ' + p.stock +
        ' &middot; rating ' + Number(p.rating).toFixed(1) + '</p></div>' +
      '<div class="admin-item-actions">' +
        '<button type="button" class="btn btn-ghost btn-small" data-edit="' + p.id + '">Edit</button>' +
        '<button type="button" class="btn btn-danger btn-small" data-delete="' + p.id + '">Delete</button>' +
      '</div></div>';
  }).join('') || '<p class="hint">No products. Add one with the form, or reset the catalogue.</p>';
  $('adminOrderCount').textContent = orders.length;
  $('adminOrdersEmpty').hidden = orders.length > 0;
  $('adminOrdersList').innerHTML = orders.map(function (o) { return orderCardHtml(o, true); }).join('');
}
function setPendingImage(value) {
  pendingImage = value || null;
  var preview = $('imagePreview');
  if (pendingImage) {
    preview.innerHTML = '<img src="' + escapeAttr(pendingImage) + '" alt="Selected product image preview">';
  } else {
    preview.textContent = 'No image — illustrated card will be used';
  }
}
function resetProductForm() {
  $('productForm').reset();
  $('fId').value = '';
  $('fImageUrl').value = '';
  setPendingImage(null);
  $('productFormTitle').textContent = 'Add a product';
  $('saveProductBtn').textContent = 'Add product';
  $('cancelEditBtn').hidden = true;
  $('productFormError').hidden = true;
}
function startEdit(id) {
  var p = productById(id);
  if (!p) return;
  $('fId').value = p.id;
  $('fName').value = p.name;
  $('fDescription').value = p.description;
  $('fPrice').value = p.price;
  $('fCategory').value = p.category;
  $('fStock').value = p.stock;
  $('fRating').value = p.rating;
  $('fImageUrl').value = p.image && p.image.indexOf('data:') !== 0 ? p.image : '';
  setPendingImage(p.image || null);
  $('productFormTitle').textContent = 'Edit product';
  $('saveProductBtn').textContent = 'Save changes';
  $('cancelEditBtn').hidden = false;
  $('productForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('fName').focus();
}
function saveProduct(event) {
  event.preventDefault();
  var error = $('productFormError');
  var name = $('fName').value.trim();
  var description = $('fDescription').value.trim();
  var price = Number($('fPrice').value);
  var category = $('fCategory').value;
  var stock = Number($('fStock').value);
  var rating = Number($('fRating').value);
  var url = $('fImageUrl').value.trim();
  function fail(message) { error.textContent = message; error.hidden = false; }
  if (!name || !description) return fail('Name and description are required.');
  if (!(price > 0)) return fail('Price must be a number above zero.');
  if (!(stock >= 0) || Math.floor(stock) !== stock) return fail('Stock must be a whole number of zero or more.');
  if (!(rating >= 0 && rating <= 5)) return fail('Rating must be between 0 and 5.');
  if (url && !/^https?:\/\//i.test(url)) return fail('Image URL must start with http:// or https://.');
  error.hidden = true;

  var image = url || pendingImage || null;
  var id = $('fId').value;
  if (id) {
    var existing = productById(id);
    if (!existing) return fail('That product no longer exists.');
    existing.name = name; existing.description = description; existing.price = Math.round(price);
    existing.category = category; existing.stock = stock; existing.rating = Math.round(rating * 10) / 10;
    existing.image = image;
    toast('Product updated — the catalogue already shows the change.');
  } else {
    products.unshift({
      id: uid('p'), name: name, description: description, price: Math.round(price),
      category: category, stock: stock, rating: Math.round(rating * 10) / 10,
      icon: 'box', hue: Math.floor(Math.random() * 360), image: image
    });
    toast('Product added to the catalogue.');
  }
  persistProducts();
  resetProductForm();
  renderCatalogue();
  renderAdmin();
  renderCart();
}
function deleteProduct(id) {
  var p = productById(id);
  if (!p) return;
  if (!window.confirm('Delete "' + p.name + '" from the catalogue? This cannot be undone.')) return;
  products = products.filter(function (item) { return item.id !== id; });
  delete cart[id];
  persistProducts(); persistCart();
  if ($('fId').value === id) resetProductForm();
  renderCatalogue(); renderAdmin(); renderCart();
  toast('Product deleted.');
}

/* ---------- Events ---------- */
document.querySelectorAll('.nav-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { showView(btn.getAttribute('data-view')); });
});
$('brandHome').addEventListener('click', function (e) { e.preventDefault(); showView('shop'); });
document.querySelectorAll('[data-goto]').forEach(function (btn) {
  btn.addEventListener('click', function () { showView(btn.getAttribute('data-goto')); });
});

$('searchInput').addEventListener('input', renderCatalogue);
$('sortSelect').addEventListener('change', renderCatalogue);
$('categoryFilter').addEventListener('change', function () {
  activeCategory = this.value;
  renderCatalogue();
});
$('chipRow').addEventListener('click', function (e) {
  var chip = e.target.closest('[data-category]');
  if (!chip) return;
  activeCategory = chip.getAttribute('data-category');
  $('categoryFilter').value = activeCategory;
  renderCatalogue();
});
$('clearFiltersBtn').addEventListener('click', function () {
  $('searchInput').value = '';
  activeCategory = 'All';
  $('categoryFilter').value = 'All';
  $('sortSelect').value = 'featured';
  renderCatalogue();
});
$('productGrid').addEventListener('click', function (e) {
  var btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  if (btn.getAttribute('data-action') === 'details') openDetail(btn.getAttribute('data-id'));
  if (btn.getAttribute('data-action') === 'add') addToCart(btn.getAttribute('data-id'), 1);
});

$('closeDetailBtn').addEventListener('click', closeDetail);
$('detailBackdrop').addEventListener('click', function (e) { if (e.target === this) closeDetail(); });
$('detailMinus').addEventListener('click', function () {
  $('detailQty').value = Math.max(1, Number($('detailQty').value || 1) - 1);
});
$('detailPlus').addEventListener('click', function () {
  var p = productById(detailProductId);
  var max = p ? Math.max(p.stock, 1) : 99;
  $('detailQty').value = Math.min(max, Number($('detailQty').value || 1) + 1);
});
$('detailAddBtn').addEventListener('click', function () {
  if (!detailProductId) return;
  addToCart(detailProductId, Math.max(1, Number($('detailQty').value || 1)));
  closeDetail();
  openCart();
});

$('openCartBtn').addEventListener('click', openCart);
$('closeCartBtn').addEventListener('click', closeCart);
$('cartOverlay').addEventListener('click', closeCart);
$('cartItems').addEventListener('click', function (e) {
  var btn = e.target.closest('[data-cart]');
  if (!btn) return;
  var id = btn.getAttribute('data-id');
  var p = productById(id);
  var action = btn.getAttribute('data-cart');
  if (action === 'remove') delete cart[id];
  else if (action === 'minus') { cart[id] -= 1; if (cart[id] <= 0) delete cart[id]; }
  else if (action === 'plus' && p) {
    if (cart[id] >= p.stock) { toast('No more stock available for ' + p.name + '.'); return; }
    cart[id] += 1;
  }
  persistCart();
  renderCart();
});
$('checkoutForm').addEventListener('submit', placeOrder);
$('confirmCloseBtn').addEventListener('click', function () { $('confirmBackdrop').hidden = true; });
$('confirmOrdersBtn').addEventListener('click', function () {
  $('confirmBackdrop').hidden = true;
  showView('orders');
});

$('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if ($('pinInput').value.trim() === ADMIN_PIN) {
    isAdmin = true;
    try { sessionStorage.setItem(SS_ADMIN, '1'); } catch (err) { /* session only */ }
    $('pinError').hidden = true;
    $('pinInput').value = '';
    renderAdmin();
    toast('Welcome back — admin panel unlocked for this session.');
  } else {
    $('pinError').hidden = false;
    $('pinInput').select();
  }
});
$('logoutBtn').addEventListener('click', function () {
  isAdmin = false;
  try { sessionStorage.removeItem(SS_ADMIN); } catch (err) { /* ignore */ }
  resetProductForm();
  renderAdmin();
  toast('Logged out of the admin panel.');
});
$('productForm').addEventListener('submit', saveProduct);
$('cancelEditBtn').addEventListener('click', resetProductForm);
$('adminProductList').addEventListener('click', function (e) {
  var edit = e.target.closest('[data-edit]');
  var del = e.target.closest('[data-delete]');
  if (edit) startEdit(edit.getAttribute('data-edit'));
  if (del) deleteProduct(del.getAttribute('data-delete'));
});
$('adminOrdersList').addEventListener('click', function (e) {
  var btn = e.target.closest('[data-fulfil]');
  if (!btn) return;
  var ref = btn.getAttribute('data-fulfil');
  orders.forEach(function (o) { if (o.ref === ref) o.status = 'Fulfilled'; });
  persistOrders();
  renderAdmin();
  renderOrders();
  toast('Order ' + ref + ' marked as fulfilled.');
});
$('fImageFile').addEventListener('change', function () {
  var file = this.files && this.files[0];
  if (!file) return;
  if (file.type.indexOf('image/') !== 0) { toast('Please choose an image file.'); return; }
  if (file.size > 1500000) toast('That image is large — a smaller one saves browser storage.');
  var reader = new FileReader();
  reader.onload = function () {
    $('fImageUrl').value = '';
    setPendingImage(String(reader.result));
    toast('Image ready — save the product to publish it.');
  };
  reader.onerror = function () { toast('Could not read that image. Try another file.'); };
  reader.readAsDataURL(file);
});
$('fImageUrl').addEventListener('input', function () {
  var url = this.value.trim();
  if (url) setPendingImage(url);
});
$('clearImageBtn').addEventListener('click', function () {
  $('fImageUrl').value = '';
  $('fImageFile').value = '';
  setPendingImage(null);
});
$('resetCatalogueBtn').addEventListener('click', function () {
  if (!window.confirm('Reset the catalogue to the 12 default products? Admin edits and uploads will be removed. Orders are kept.')) return;
  products = SEED_PRODUCTS.map(function (p) { return Object.assign({}, p); });
  cart = {};
  persistProducts(); persistCart();
  resetProductForm();
  renderCatalogue(); renderAdmin(); renderCart();
  toast('Catalogue reset to the default products.');
});

document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (!$('detailBackdrop').hidden) closeDetail();
  else if (!$('confirmBackdrop').hidden) $('confirmBackdrop').hidden = true;
  else if (!$('cartDrawer').hidden) closeCart();
});

/* ---------- Init ---------- */
renderCatalogue();
renderCart();
renderOrdersBadge();
renderAdmin();
