import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: [/localhost/, /127\.0\.0\.1/], credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 300 }));

const sellers = [
  { id: "seller-a", name: "Aarav Electronics", status: "approved" },
  { id: "seller-b", name: "TechMitra", status: "approved" },
  { id: "seller-c", name: "Green Basket", status: "approved" },
];

const departments = ["Mobiles","Computers","Electronics","Appliances","Fashion","Footwear","Beauty","Home & Kitchen","Furniture","Grocery","Books","Toys","Baby","Sports","Automotive","Tools","Pet Supplies","Jewellery","Luggage","Office Supplies"];
const seedNames = [
  "Nova Smartphone","Urban Laptop","Pulse Earbuds","Smart Watch","Digital Camera","Air Fryer",
  "Cotton Kurta","Running Shoes","Face Serum","Cookware Set","Ergonomic Chair","Basmati Rice",
  "Mystery Novel","Building Blocks","Baby Stroller","Yoga Mat","Tyre Inflator","Hand Tool Kit",
  "Pet Food","Gold-Tone Earrings","Cabin Luggage","Desk Organiser"
];

const products = departments.flatMap((department, d) =>
  Array.from({ length: 6 }, (_, i) => {
    const n = d * 6 + i;
    const seller = sellers[n % sellers.length];
    return {
      id: `p${n + 1}`,
      title: `${seedNames[n % seedNames.length]} ${n + 1}`,
      department,
      brand: ["Nova","Urban","Pulse","Aarav","Mitra","Hind"][n % 6],
      pricePaise: (399 + n * 137) * 100,
      mrpPaise: (499 + n * 163) * 100,
      rating: Number((3.8 + (n % 12) / 10).toFixed(1)),
      reviewCount: 18 + (n * 7) % 800,
      stock: 3 + (n * 5) % 40,
      sellerId: seller.id,
      sellerName: seller.name,
      storage: n % 3 === 0 ? "128 GB" : n % 3 === 1 ? "256 GB" : undefined,
      image: `https://picsum.photos/seed/cartnest-${n + 1}/600/600`,
      paidPlacement: n % 17 === 0,
    };
  })
);

const carts = new Map();
const orders = [];

app.get("/api/v1/health", (_req, res) => res.json({ status: "ok", version: "v1" }));
app.get("/api/v1/catalogue", (req, res) => {
  const { q = "", department = "", storage = "", sort = "popular", page = "1", limit = "20" } = req.query;
  let data = products.filter(p =>
    (!q || `${p.title} ${p.brand} ${p.department}`.toLowerCase().includes(q.toLowerCase())) &&
    (!department || p.department === department) &&
    (!storage || p.storage === storage)
  );
  if (sort === "price-low") data.sort((a, b) => a.pricePaise - b.pricePaise);
  if (sort === "price-high") data.sort((a, b) => b.pricePaise - a.pricePaise);
  const p = Math.max(1, Number(page));
  const size = Math.min(100, Math.max(1, Number(limit)));
  res.json({ data: data.slice((p - 1) * size, p * size), total: data.length, page: p, limit: size, departments });
});

app.get("/api/v1/products/:id", (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  const alternate = products.find(p => p.title.includes("Nova") && p.id !== product.id);
  res.json({
    ...product,
    offers: [
      { sellerId: product.sellerId, sellerName: product.sellerName, pricePaise: product.pricePaise, stock: product.stock, delivery: "Delivery by Wed, 23 Dec" },
      ...(alternate ? [{ sellerId: alternate.sellerId, sellerName: alternate.sellerName, pricePaise: alternate.pricePaise + 1000, stock: alternate.stock, delivery: "Delivery by Thu, 24 Dec" }] : [])
    ],
  });
});

app.get("/api/v1/cart/:cartId", (req, res) => res.json(carts.get(req.params.cartId) || { items: [] }));
app.put("/api/v1/cart/:cartId", (req, res) => {
  const cart = { items: Array.isArray(req.body.items) ? req.body.items : [] };
  carts.set(req.params.cartId, cart);
  res.json(cart);
});

app.post("/api/v1/checkout", (req, res) => {
  const { cartId, items = [], payment = "simulator", pin } = req.body;
  if (!items.length) return res.status(400).json({ error: "Cart is empty" });
  if (!/^\d{6}$/.test(pin || "")) return res.status(400).json({ error: "Invalid PIN code" });
  const key = req.headers["idempotency-key"];
  const existing = key && orders.find(o => o.idempotencyKey === key);
  if (existing) return res.status(200).json(existing);
  const subtotal = items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0);
  const shipping = subtotal >= 49900 ? 0 : 7900;
  const order = {
    id: `CN-${String(orders.length + 1001)}`,
    idempotencyKey: key,
    status: payment === "cod" ? "confirmed-cod" : "paid",
    paymentStatus: payment === "simulator" ? "simulated-success" : "pending",
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    shipments: [...new Set(items.map(i => i.sellerId))].map(sellerId => ({ sellerId, status: "confirmed", eta: "23 Dec" })),
  };
  orders.push(order);
  carts.delete(cartId);
  res.status(201).json(order);
});

app.get("/api/v1/orders", (_req, res) => res.json(orders));
app.get("/api/v1/orders/:id", (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

app.get("/api/v1/sellers/:id/dashboard", (req, res) => {
  const sellerOrders = orders.filter(o => o.shipments?.some(s => s.sellerId === req.params.id));
  res.json({
    salesToday: sellerOrders.reduce((sum, o) => sum + o.total, 0),
    awaitingDispatch: sellerOrders.length,
    unitsSold: sellerOrders.reduce((sum, o) => sum + o.items.reduce((n, i) => n + i.quantity, 0), 0),
    revenue: sellerOrders.reduce((sum, o) => sum + o.total, 0),
  });
});

app.listen(process.env.PORT || 4000, () => console.log("CartNest API listening on http://localhost:4000"));
