import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, useSearchParams, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { formatINR, storeConfig } from "@cartnest/shared";
import "./styles.css";

const queryClient = new QueryClient();
const cartKey = "cartnest-cart";
const readCart = () => JSON.parse(localStorage.getItem(cartKey) || "[]");
const writeCart = (items) => localStorage.setItem(cartKey, JSON.stringify(items));

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to load data");
  return response.json();
}

function Logo() {
  return <Link className="logo" to="/" aria-label="CartNest home"><span className="logo-mark">C</span><b>{storeConfig.name}</b></Link>;
}

function Header({ cartCount, language, setLanguage }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const submit = (event) => { event.preventDefault(); navigate(`/search?q=${encodeURIComponent(query)}`); };
  return (
    <header className="header">
      <div className="header-row">
        <Logo />
        <button className="delivery" type="button"><span>Delivering to</span><b>560001 · Bengaluru</b></button>
        <form className="search" onSubmit={submit}>
          <select aria-label="Department"><option>All</option><option>Electronics</option><option>Fashion</option></select>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search CartNest" aria-label="Search CartNest" />
          <button aria-label="Submit search">⌕</button>
        </form>
        <select className="language" value={language} onChange={e => setLanguage(e.target.value)} aria-label="Language"><option value="en">EN</option><option value="hi">हि</option></select>
        <Link className="account" to="/account"><span>Hello, sign in</span><b>Account & Lists</b></Link>
        <Link className="account" to="/orders"><span>Returns</span><b>& Orders</b></Link>
        <Link className="cart" to="/cart" aria-label={`Cart with ${cartCount} items`}><span>{cartCount}</span>Cart</Link>
      </div>
      <nav className="nav-row" aria-label="Main navigation">
        <button type="button">☰ All</button>
        <Link to="/search?department=Mobiles">Mobiles</Link><Link to="/search?department=Electronics">Electronics</Link>
        <Link to="/search?department=Fashion">Fashion</Link><Link to="/search?department=Grocery">Grocery</Link>
        <Link to="/deals">Today's Deals</Link><Link to="/service">Customer Service</Link>
        <a className="seller-link" href="http://localhost:4174" target="_blank" rel="noreferrer">Sell on CartNest</a>
      </nav>
    </header>
  );
}

function Stars({ value }) {
  return <span className="stars" aria-label={`${value} out of 5 stars`}>★ <b>{value}</b></span>;
}

function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      {product.paidPlacement && <span className="placement">Sponsored</span>}
      <Link to={`/product/${product.id}`} className="product-image-wrap">
        <img src={product.image} alt={product.title} loading="lazy" />
      </Link>
      <div className="product-info">
        <Link to={`/product/${product.id}`}><h3>{product.title}</h3></Link>
        <Stars value={product.rating} /><span className="review-count">({product.reviewCount})</span>
        <div className="price"><strong>{formatINR(product.pricePaise)}</strong><del>{formatINR(product.mrpPaise)}</del></div>
        <p className="delivery">FREE delivery by tomorrow</p>
        <button onClick={() => onAdd(product)} className="add-button">Add to cart</button>
      </div>
    </article>
  );
}

function addToCart(product) {
  const cart = readCart();
  const found = cart.find(i => i.id === product.id);
  if (found) found.quantity += 1;
  else cart.push({ id: product.id, title: product.title, image: product.image, pricePaise: product.pricePaise, sellerId: product.sellerId, sellerName: product.sellerName, quantity: 1 });
  writeCart(cart);
  window.dispatchEvent(new Event("cart-updated"));
}

function Home() {
  const { data, isLoading } = useQuery({ queryKey: ["catalogue-home"], queryFn: () => getJson("/api/v1/catalogue?limit=12") });
  const promos = [
    ["Big Indian Sale","Up to 70% off","/search?q=Sale"],
    ["Smartphones","From ₹6,999","/search?department=Mobiles"],
    ["Home refresh","Kitchen bestsellers","/search?department=Home%20%26%20Kitchen"],
    ["Fashion finds","New season styles","/search?department=Fashion"],
  ];
  return (
    <main>
      <section className="campaign" aria-label="Promotions">
        {promos.map(([title, copy, url]) => (
          <Link to={url} className="promo" key={title}><small>{copy}</small><h2>{title}</h2><span>Shop now →</span></Link>
        ))}
      </section>
      <section className="shopping-section">
        <div className="section-heading"><h2>Deals under ₹499</h2><Link to="/search">See all</Link></div>
        {isLoading ? <div className="loading">Loading offers…</div> :
          <div className="product-grid">{data.data.slice(0, 8).map(p => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}</div>}
      </section>
    </main>
  );
}

function SearchPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get("q") || "";
  const department = params.get("department") || "";
  const storage = params.get("storage") || "";
  const sort = params.get("sort") || "popular";
  const { data, isLoading } = useQuery({
    queryKey: ["search", q, department, storage, sort],
    queryFn: () => getJson(`/api/v1/catalogue?q=${encodeURIComponent(q)}&department=${encodeURIComponent(department)}&storage=${encodeURIComponent(storage)}&sort=${sort}`),
  });
  const setParam = (key, value) => { const next = new URLSearchParams(params); value ? next.set(key, value) : next.delete(key); navigate(`/search?${next}`); };
  return (
    <main className="results-layout">
      <aside className="filters">
        <h2>Filters</h2><h3>Department</h3>
        {["Mobiles","Electronics","Fashion","Grocery","Home & Kitchen"].map(d => <label key={d}><input type="checkbox" checked={department === d} onChange={() => setParam("department", department === d ? "" : d)} /> {d}</label>)}
        <h3>Storage</h3>{["128 GB","256 GB"].map(s => <label key={s}><input type="checkbox" checked={storage === s} onChange={() => setParam("storage", storage === s ? "" : s)} /> {s}</label>)}
      </aside>
      <section className="results">
        <div className="results-head"><h1>{q ? `Results for "${q}"` : department || "All products"} <small>{data?.total || 0} items</small></h1>
          <select value={sort} onChange={e => setParam("sort", e.target.value)} aria-label="Sort results"><option value="popular">Popular</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div>
        {isLoading ? <div className="loading">Searching…</div> : data.data.length ? <div className="product-grid results-grid">{data.data.map(p => <ProductCard key={p.id} product={p} onAdd={addToCart}/>)}</div> : <div className="empty-state"><h2>No exact matches</h2><p>Try a broader search or clear a filter.</p><Link to="/search">Browse all products</Link></div>}
      </section>
    </main>
  );
}

function ProductPage() {
  const { id } = useParams();
  const { data: product, isLoading } = useQuery({ queryKey: ["product", id], queryFn: () => getJson(`/api/v1/products/${id}`) });
  if (isLoading) return <main className="loading">Loading product…</main>;
  if (!product) return <main>Product unavailable</main>;
  return (
    <main className="product-page">
      <section className="gallery"><img src={product.image} alt={product.title}/><div className="thumbnails">◼ ◼ ◼ ◼</div></section>
      <section className="product-detail"><p className="brand">Visit the {product.brand} store</p><h1>{product.title}</h1><Stars value={product.rating}/><span> {product.reviewCount} ratings</span><hr/>
        <div className="price big"><strong>{formatINR(product.pricePaise)}</strong><del>{formatINR(product.mrpPaise)}</del></div><p>Inclusive of all taxes</p>
        <h3>About this item</h3><ul><li>Genuine CartNest Marketplace selection</li><li>Reliable 7-day replacement option</li><li>Secure checkout and tracked delivery</li></ul>
        <h3>Alternate offers</h3>{product.offers.map(o => <button className="offer" key={o.sellerId} onClick={() => addToCart({...product, sellerId:o.sellerId, sellerName:o.sellerName, pricePaise:o.pricePaise})}><span><b>{o.sellerName}</b><br/>Ships to your PIN</span><strong>{formatINR(o.pricePaise)}</strong></button>)}
      </section>
      <aside className="buy-box"><strong>{formatINR(product.pricePaise)}</strong><p className="green">FREE delivery by 23 Dec</p><b className="stock">In stock</b><select aria-label="Quantity"><option>Quantity: 1</option><option>Quantity: 2</option></select><button onClick={() => addToCart(product)} className="cart-action">Add to Cart</button><Link className="buy-action" to="/checkout">Buy Now</Link></aside>
    </main>
  );
}

function CartPage() {
  const [items, setItems] = useState(readCart);
  const update = next => { writeCart(next); setItems(next); window.dispatchEvent(new Event("cart-updated")); };
  const remove = id => update(items.filter(i => i.id !== id));
  const subtotal = items.reduce((sum, i) => sum + i.pricePaise * i.quantity, 0);
  return <main className="cart-page"><section><h1>Shopping Cart</h1>{items.length ? items.map(i => <article className="cart-item" key={i.id}><img src={i.image} alt="" /><div><h2>{i.title}</h2><p className="green">In stock</p><label>Qty <select value={i.quantity} onChange={e => update(items.map(x => x.id === i.id ? {...x, quantity: Number(e.target.value)} : x))}><option>1</option><option>2</option><option>3</option></select></label><button onClick={() => remove(i.id)}>Delete</button></div><strong>{formatINR(i.pricePaise * i.quantity)}</strong></article>) : <div className="empty-state"><h2>Your CartNest cart is empty</h2><Link to="/">Continue shopping</Link></div>}</section><aside className="cart-summary"><h2>Subtotal ({items.reduce((n,i)=>n+i.quantity,0)} items): <strong>{formatINR(subtotal)}</strong></h2><Link className="checkout-button" to="/checkout">Proceed to checkout</Link></aside></main>;
}

function Checkout() {
  const navigate = useNavigate();
  const [items] = useState(readCart);
  const [pin, setPin] = useState("");
  const [payment, setPayment] = useState("simulator");
  const [error, setError] = useState("");
  const subtotal = items.reduce((sum,i)=>sum+i.pricePaise*i.quantity,0);
  const placeOrder = async () => {
    setError("");
    try {
      const response = await fetch("/api/v1/checkout", { method:"POST", headers:{"Content-Type":"application/json","Idempotency-Key":crypto.randomUUID()}, body:JSON.stringify({cartId:"guest",items,pin,payment}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      writeCart([]);
      window.dispatchEvent(new Event("cart-updated"));
      navigate("/confirmation", { state:{order:data} });
    } catch (e) { setError(e.message); }
  };
  return <main className="checkout"><h1>Checkout</h1><section><h2>1. Delivery address</h2><label>6-digit PIN code<input value={pin} onChange={e=>setPin(e.target.value)} inputMode="numeric" maxLength={6}/></label><label>Address<textarea defaultValue="Flat 12, Demo Residency, Bengaluru"/></label><h2>2. Payment method</h2><label><input type="radio" checked={payment==="simulator"} onChange={()=>setPayment("simulator")}/> Local payment simulator</label><label><input type="radio" checked={payment==="cod"} onChange={()=>setPayment("cod")}/> Cash on Delivery</label></section><aside className="cart-summary"><h2>Order summary</h2><p>Items: {formatINR(subtotal)}</p><p>Shipping: Free</p><hr/><h3>Total: {formatINR(subtotal)}</h3>{error && <p className="error">{error}</p>}<button className="checkout-button" onClick={placeOrder} disabled={!items.length}>Place order</button></aside></main>;
}

function Confirmation() {
  const location = useLocation();
  const state = location.state;
  return <main className="confirmation"><div className="success">✓</div><h1>Order confirmed</h1>{state?.order && <><p>Order <b>{state.order.id}</b></p><p>Total: {formatINR(state.order.total)}</p><p>{state.order.shipments.length} shipment(s) created</p></>}<Link to="/orders">View orders</Link></main>;
}

function Orders() {
  const { data=[] } = useQuery({ queryKey:["orders"], queryFn:()=>getJson("/api/v1/orders") });
  return <main className="orders"><h1>Your Orders</h1>{data.length ? data.map(o=><article key={o.id}><h2>{o.id}</h2><p>{o.status} · {formatINR(o.total)}</p><Link to={`/track/${o.id}`}>Track shipment</Link></article>) : <div className="empty-state"><h2>No recent orders</h2><Link to="/">Start shopping</Link></div>}</main>;
}

function Tracking() {
  const { id } = useParams();
  return <main className="tracking"><h1>Shipment tracking</h1><p>Order {id}</p><ol className="timeline"><li className="done">Confirmed</li><li className="done">Packed</li><li>Shipped</li><li>Out for delivery</li><li>Delivered</li></ol><a href="/api/v1/orders">Download invoice (demo)</a></main>;
}

function Account() { return <main className="simple-page"><h1>Your Account</h1><div className="tiles"><Link to="/orders">Orders</Link><Link to="/cart">Cart</Link><Link to="/membership">Membership</Link></div></main>; }
function Membership() { return <main className="simple-page"><h1>CartNest Plus</h1><p>Local demo membership plan · ₹299/year</p><button className="checkout-button">Join (simulation)</button></main>; }

function App() {
  const [cartCount, setCartCount] = useState(() => readCart().reduce((n,i)=>n+i.quantity,0));
  const [language, setLanguage] = useState("en");
  useEffect(() => {
    const update = () => setCartCount(readCart().reduce((n,i)=>n+i.quantity,0));
    window.addEventListener("cart-updated", update);
    return () => window.removeEventListener("cart-updated", update);
  }, []);
  return <><Header cartCount={cartCount} language={language} setLanguage={setLanguage}/><Routes><Route path="/" element={<Home/>}/><Route path="/search" element={<SearchPage/>}/><Route path="/deals" element={<SearchPage/>}/><Route path="/product/:id" element={<ProductPage/>}/><Route path="/cart" element={<CartPage/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/confirmation" element={<Confirmation/>}/><Route path="/orders" element={<Orders/>}/><Route path="/track/:id" element={<Tracking/>}/><Route path="/account" element={<Account/>}/><Route path="/membership" element={<Membership/>}/><Route path="*" element={<main className="empty-state"><h1>Page not found</h1><Link to="/">Back to CartNest</Link></main>}/></Routes><footer><div><b>Get to Know Us</b><a>About</a><a>Careers</a></div><div><b>Make Money</b><a href="http://localhost:4174">Sell with us</a></div><Link className="back-top" to="/" onClick={()=>window.scrollTo({top:0})}>Back to top</Link></footer></>;
}

createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><BrowserRouter><App/></BrowserRouter></QueryClientProvider>);
