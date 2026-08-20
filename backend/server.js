/**
 * KEYFORGE — backend API
 * Zero external dependencies. Run with: node server.js
 * Persists to db.json next to this file.
 */
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, "db.json");
const SECRET = "keyforge-dev-secret-change-me";

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const CATEGORIES = [
  { slug: "keyboards", name: "Keyboards" },
  { slug: "switches", name: "Switches" },
  { slug: "keycaps", name: "Keycap Sets" },
  { slug: "accessories", name: "Accessories" },
];

const seedProducts = () => [
  {
    id: "kb-01", slug: "voidcore-75", name: "Voidcore 75",
    category: "keyboards", price: 189, compareAt: 219, tag: "Bestseller",
    rating: 4.8, reviews: 312, stock: 42,
    colorway: { top: "#1b1b20", side: "#0d0d10", accent: "#c6ff3d" },
    specs: { layout: "75%", switch: "Hot-swap linear", connectivity: "USB-C / 2.4GHz / BT5.0", backlight: "South-facing RGB" },
    description: "A gasket-mounted 75% board tuned for a deep, marbled sound profile. CNC aluminum case, PE foam stack, hot-swap sockets for any 5-pin switch.",
  },
  {
    id: "kb-02", slug: "signal-tkl", name: "Signal TKL",
    category: "keyboards", price: 149, tag: "New",
    rating: 4.6, reviews: 98, stock: 65,
    colorway: { top: "#eeece6", side: "#c9c6bd", accent: "#8b7cff" },
    specs: { layout: "TKL", switch: "Hot-swap tactile", connectivity: "USB-C", backlight: "White backlight" },
    description: "Tenkeyless in warm off-white polycarbonate. Designed for long writing sessions — soft tactile bump, zero rattle.",
  },
  {
    id: "kb-03", slug: "monolith-full", name: "Monolith Full-Size",
    category: "keyboards", price: 229,
    rating: 4.7, reviews: 154, stock: 18,
    colorway: { top: "#14151a", side: "#07070a", accent: "#ff6b4a" },
    specs: { layout: "100%", switch: "Fixed linear", connectivity: "USB-C", backlight: "Per-key RGB" },
    description: "Full-size workhorse for people who still use the numpad. Milled from a single aluminum billet, brass weight included.",
  },
  {
    id: "kb-04", slug: "atlas-65", name: "Atlas 65",
    category: "keyboards", price: 159, tag: "Limited",
    rating: 4.9, reviews: 71, stock: 9,
    colorway: { top: "#233043", side: "#111a26", accent: "#5be0ff" },
    specs: { layout: "65%", switch: "Hot-swap tactile", connectivity: "USB-C / BT5.0", backlight: "South-facing RGB" },
    description: "Compact 65% in a deep ocean colorway. Limited production run of 400 units, individually numbered backplate.",
  },
  {
    id: "sw-01", slug: "lumen-linear", name: "Lumen Linear Switches (x90)",
    category: "switches", price: 34,
    rating: 4.7, reviews: 210, stock: 300,
    colorway: { top: "#c6ff3d", side: "#8fce1f", accent: "#0b0b0e" },
    specs: { layout: "5-pin", switch: "62g linear", connectivity: "—", backlight: "Translucent housing" },
    description: "Factory-lubed linear switches with a long-pole stem for reduced wobble. Smooth from the first press.",
  },
  {
    id: "sw-02", slug: "amber-tactile", name: "Amber Tactile Switches (x90)",
    category: "switches", price: 36, tag: "New",
    rating: 4.5, reviews: 64, stock: 180,
    colorway: { top: "#ff6b4a", side: "#c94a2c", accent: "#0b0b0e" },
    specs: { layout: "5-pin", switch: "67g tactile", connectivity: "—", backlight: "Translucent housing" },
    description: "A pronounced, rounded tactile bump with almost no post-bump travel. Great for touch typists.",
  },
  {
    id: "sw-03", slug: "violet-silent", name: "Violet Silent Switches (x90)",
    category: "switches", price: 38,
    rating: 4.4, reviews: 47, stock: 150,
    colorway: { top: "#8b7cff", side: "#5c4fd1", accent: "#0b0b0e" },
    specs: { layout: "5-pin", switch: "55g silent linear", connectivity: "—", backlight: "Translucent housing" },
    description: "Dual-stage dampening for open-office typing without the click. Barely audible, still buttery.",
  },
  {
    id: "kc-01", slug: "graphite-pbt", name: "Graphite PBT Keycap Set",
    category: "keycaps", price: 79, tag: "Bestseller",
    rating: 4.8, reviews: 188, stock: 90,
    colorway: { top: "#3a3a42", side: "#222229", accent: "#c6ff3d" },
    specs: { layout: "Cherry profile", switch: "—", connectivity: "—", backlight: "Shine-through legends" },
    description: "Thick-wall PBT in a dye-sublimated graphite colorway. 9 layers deep dye, legends never fade.",
  },
  {
    id: "kc-02", slug: "sandstone-pbt", name: "Sandstone PBT Keycap Set",
    category: "keycaps", price: 79,
    rating: 4.6, reviews: 76, stock: 60,
    colorway: { top: "#e7ddc9", side: "#c4b89c", accent: "#7a6d52" },
    specs: { layout: "Cherry profile", switch: "—", connectivity: "—", backlight: "Non shine-through" },
    description: "A warm, sand-and-clay palette that photographs beautifully. Doubleshot legends, textured top.",
  },
  {
    id: "ac-01", slug: "current-deskmat", name: "Current Deskmat XL",
    category: "accessories", price: 39,
    rating: 4.7, reviews: 132, stock: 200,
    colorway: { top: "#0b0b0e", side: "#000000", accent: "#c6ff3d" },
    specs: { layout: "900×400mm", switch: "—", connectivity: "—", backlight: "—" },
    description: "Stitched-edge deskmat with a gradient wave print. 4mm high-density base, zero curl.",
  },
  {
    id: "ac-02", slug: "coiled-usbc", name: "Coiled USB-C Cable",
    category: "accessories", price: 24, tag: "New",
    rating: 4.5, reviews: 55, stock: 260,
    colorway: { top: "#8b7cff", side: "#5c4fd1", accent: "#eeece6" },
    specs: { layout: "1.8m coiled", switch: "—", connectivity: "USB-C to USB-C", backlight: "—" },
    description: "Aviator-connector coiled cable, detachable at the keyboard end. Holds its curl for years.",
  },
  {
    id: "ac-03", slug: "walnut-wrist-rest", name: "Walnut Wrist Rest",
    category: "accessories", price: 45,
    rating: 4.9, reviews: 91, stock: 70,
    colorway: { top: "#6b4a2f", side: "#3f2a1a", accent: "#c6ff3d" },
    specs: { layout: "75/TKL width", switch: "—", connectivity: "—", backlight: "—" },
    description: "Solid walnut with a hand-rubbed oil finish. Felt base pads keep it planted on any deskmat.",
  },
];

function loadDB() {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    } catch (e) {
      console.error("Failed to parse db.json, reseeding.", e);
    }
  }
  const fresh = { products: seedProducts(), users: [], carts: {}, orders: [] };
  fs.writeFileSync(DB_FILE, JSON.stringify(fresh, null, 2));
  return fresh;
}

let db = loadDB();
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), () => {});
  }, 150);
}

// ---------------------------------------------------------------------------
// Auth helpers (mini stateless token, not real JWT but same idea)
// ---------------------------------------------------------------------------
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}
function verify(token) {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
function checkPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const check = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(check));
}

function getActor(req) {
  const auth = req.headers["authorization"];
  const token = auth && auth.startsWith("Bearer ") ? auth.slice(7) : null;
  const payload = verify(token);
  if (payload && payload.uid) {
    const user = db.users.find((u) => u.id === payload.uid);
    if (user) return { type: "user", id: user.id, user };
  }
  const guestId = req.headers["x-guest-id"];
  if (guestId) return { type: "guest", id: `guest:${guestId}` };
  return null;
}

function cartFor(actorId) {
  if (!db.carts[actorId]) db.carts[actorId] = { items: [] };
  return db.carts[actorId];
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------
function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Guest-Id",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}
function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email };
}
function cartTotal(cart) {
  return cart.items.reduce((sum, it) => {
    const p = db.products.find((p) => p.id === it.productId);
    return sum + (p ? p.price * it.qty : 0);
  }, 0);
}
function enrichCart(cart) {
  const items = cart.items.map((it) => {
    const p = db.products.find((p) => p.id === it.productId);
    return { ...it, product: p || null, lineTotal: p ? +(p.price * it.qty).toFixed(2) : 0 };
  });
  return { items, subtotal: +cartTotal(cart).toFixed(2) };
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
const routes = [];
function route(method, pattern, handler) {
  const keys = [];
  const regex = new RegExp(
    "^" + pattern.replace(/:[a-zA-Z]+/g, (m) => {
      keys.push(m.slice(1));
      return "([^/]+)";
    }) + "$"
  );
  routes.push({ method, regex, keys, handler });
}

route("GET", "/api/categories", async (req, res) => {
  send(res, 200, CATEGORIES);
});

route("GET", "/api/products", async (req, res, params, url) => {
  let list = db.products.slice();
  const category = url.searchParams.get("category");
  const search = url.searchParams.get("search");
  const sort = url.searchParams.get("sort");
  if (category) list = list.filter((p) => p.category === category);
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  send(res, 200, list);
});

route("GET", "/api/products/:slug", async (req, res, params) => {
  const p = db.products.find((p) => p.slug === params.slug);
  if (!p) return send(res, 404, { error: "Product not found" });
  send(res, 200, p);
});

route("POST", "/api/auth/register", async (req, res) => {
  const body = await readBody(req);
  const { name, email, password } = body;
  if (!name || !email || !password || password.length < 6) {
    return send(res, 400, { error: "Name, email, and a password of 6+ characters are required." });
  }
  if (db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return send(res, 409, { error: "An account with that email already exists." });
  }
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  persist();
  const token = sign({ uid: user.id });
  send(res, 201, { token, user: publicUser(user) });
});

route("POST", "/api/auth/login", async (req, res) => {
  const body = await readBody(req);
  const { email, password } = body;
  const user = db.users.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());
  if (!user || !checkPassword(password || "", user.passwordHash)) {
    return send(res, 401, { error: "Invalid email or password." });
  }
  const token = sign({ uid: user.id });
  send(res, 200, { token, user: publicUser(user) });
});

route("GET", "/api/me", async (req, res) => {
  const actor = getActor(req);
  if (!actor || actor.type !== "user") return send(res, 401, { error: "Not authenticated." });
  send(res, 200, publicUser(actor.user));
});

route("GET", "/api/cart", async (req, res) => {
  const actor = getActor(req);
  if (!actor) return send(res, 200, { items: [], subtotal: 0 });
  send(res, 200, enrichCart(cartFor(actor.id)));
});

route("POST", "/api/cart/items", async (req, res) => {
  const actor = getActor(req);
  if (!actor) return send(res, 400, { error: "Missing auth token or X-Guest-Id header." });
  const body = await readBody(req);
  const { productId, qty } = body;
  const product = db.products.find((p) => p.id === productId);
  if (!product) return send(res, 404, { error: "Product not found." });
  const cart = cartFor(actor.id);
  const existing = cart.items.find((it) => it.productId === productId);
  if (existing) existing.qty += qty || 1;
  else cart.items.push({ id: crypto.randomUUID(), productId, qty: qty || 1 });
  persist();
  send(res, 200, enrichCart(cart));
});

route("PATCH", "/api/cart/items/:id", async (req, res, params) => {
  const actor = getActor(req);
  if (!actor) return send(res, 400, { error: "Missing auth token or X-Guest-Id header." });
  const body = await readBody(req);
  const cart = cartFor(actor.id);
  const item = cart.items.find((it) => it.id === params.id);
  if (!item) return send(res, 404, { error: "Cart item not found." });
  item.qty = Math.max(1, body.qty || 1);
  persist();
  send(res, 200, enrichCart(cart));
});

route("DELETE", "/api/cart/items/:id", async (req, res, params) => {
  const actor = getActor(req);
  if (!actor) return send(res, 400, { error: "Missing auth token or X-Guest-Id header." });
  const cart = cartFor(actor.id);
  cart.items = cart.items.filter((it) => it.id !== params.id);
  persist();
  send(res, 200, enrichCart(cart));
});

route("POST", "/api/orders", async (req, res) => {
  const actor = getActor(req);
  if (!actor) return send(res, 400, { error: "Missing auth token or X-Guest-Id header." });
  const cart = cartFor(actor.id);
  if (!cart.items.length) return send(res, 400, { error: "Cart is empty." });
  const body = await readBody(req);
  const enriched = enrichCart(cart);
  const order = {
    id: crypto.randomUUID(),
    number: "KF-" + Math.floor(100000 + Math.random() * 900000),
    actorId: actor.id,
    items: enriched.items,
    subtotal: enriched.subtotal,
    shipping: enriched.subtotal > 100 ? 0 : 12,
    total: +(enriched.subtotal + (enriched.subtotal > 100 ? 0 : 12)).toFixed(2),
    shippingAddress: body.shippingAddress || null,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };
  db.orders.push(order);
  cart.items = [];
  persist();
  send(res, 201, order);
});

route("GET", "/api/orders", async (req, res) => {
  const actor = getActor(req);
  if (!actor) return send(res, 200, []);
  const mine = db.orders.filter((o) => o.actorId === actor.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  send(res, 200, mine);
});

route("GET", "/api/orders/:id", async (req, res, params) => {
  const actor = getActor(req);
  const order = db.orders.find((o) => o.id === params.id);
  if (!order || !actor || order.actorId !== actor.id) return send(res, 404, { error: "Order not found." });
  send(res, 200, order);
});

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------
const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  const url = new URL(req.url, `http://${req.headers.host}`);
  for (const r of routes) {
    if (r.method !== req.method) continue;
    const m = url.pathname.match(r.regex);
    if (!m) continue;
    const params = {};
    r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
    try {
      return await r.handler(req, res, params, url);
    } catch (err) {
      console.error(err);
      return send(res, 500, { error: "Internal server error." });
    }
  }
  send(res, 404, { error: "Not found." });
});

server.listen(PORT, () => {
  console.log(`KEYFORGE API running → http://localhost:${PORT}`);
});
