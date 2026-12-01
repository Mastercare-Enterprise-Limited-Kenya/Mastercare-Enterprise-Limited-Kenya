"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, cropTypes, formatKES, products, type FarmProduct } from "@/data/products";

type CartLine = { key: string; productId: string; pack: string; price: number; quantity: number };
type PaymentMethod = "M-Pesa Paybill/Till" | "Pay on Delivery" | "Proforma Invoice";
const WHATSAPP = "254742077375";
const money = (n: number) => formatKES(n);
const discount = (price: number, original: number) => Math.max(0, Math.round((1 - price / original) * 100));

function Icon({ name }: { name: "search" | "cart" | "close" | "plus" | "minus" | "arrow" | "menu" }) {
  const paths: Record<string, string> = {
    search: "M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z",
    cart: "M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6M10 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
    close: "M18 6 6 18M6 6l12 12",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    arrow: "M5 12h14m-7-7 7 7-7 7",
    menu: "M4 6h16M4 12h16M4 18h16"
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function ProductArt({ product, large = false }: { product: FarmProduct; large?: boolean }) {
  const tones: Record<string, string> = {
    Herbicides: "from-lime-100 to-green-50",
    Insecticides: "from-amber-100 to-orange-50",
    Fungicides: "from-emerald-100 to-teal-50",
    "Fertilizers & Foliar Feeds": "from-yellow-100 to-lime-50",
    "Certified Seeds": "from-orange-100 to-yellow-50",
    "Spraying Equipment": "from-sky-100 to-cyan-50"
  };
  return <div className={`relative flex ${large ? "h-64" : "h-48"} items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${tones[product.category]}`}>
    <div className="absolute -right-7 -top-8 h-36 w-36 rounded-full border border-white/80" />
    <div className="absolute -bottom-12 -left-5 h-40 w-40 rounded-full border border-white/70" />
    <span className={`relative drop-shadow-sm ${large ? "text-8xl" : "text-7xl"}`} role="img" aria-label={product.category}>{product.icon}</span>
    <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-forest">Mastercare Select</span>
  </div>;
}

function ProductCard({ product, selectedPack, onPack, onAdd, onView }: {
  product: FarmProduct; selectedPack: string; onPack: (pack: string) => void; onAdd: () => void; onView: () => void;
}) {
  const pack = product.packSizes.find((p) => p.label === selectedPack) ?? product.packSizes[0];
  const off = discount(pack.price, pack.originalPrice);
  return <article className="product-card group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl">
    <div className="relative">
      <ProductArt product={product} />
      {off > 0 && <span className="absolute right-3 top-3 rounded-md bg-[#D97706] px-2.5 py-1 text-xs font-black text-white">{off}% OFF</span>}
      <span className={`absolute left-3 top-3 rounded-md px-2 py-1 text-[10px] font-bold ${product.stock === "In stock" ? "bg-emerald-700 text-white" : product.stock === "Low stock" ? "bg-amber-500 text-white" : "bg-slate-700 text-white"}`}>{product.stock}</span>
    </div>
    <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">{product.brand} · {product.category}</p>
      <h3 className="mt-2 line-clamp-2 min-h-11 text-sm font-bold leading-5 text-slate-900">{product.name}</h3>
      <p className="mt-1 line-clamp-1 text-xs text-slate-500">{product.activeIngredient}</p>
      <div className="mt-2 flex items-center gap-1 text-xs text-amber-500"><span>★</span><strong>{product.rating.toFixed(1)}</strong><span className="text-slate-400">({product.reviews})</span></div>
      <label className="mt-3 text-[11px] font-semibold text-slate-500">Pack size</label>
      <select aria-label={`Pack size for ${product.name}`} value={selectedPack} onChange={(e) => onPack(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-600">
        {product.packSizes.map((p) => <option key={p.label} value={p.label}>{p.label}</option>)}
      </select>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <strong className="text-lg font-black text-slate-900">{money(pack.price)}</strong>
        <span className="text-xs text-slate-400 line-through">{money(pack.originalPrice)}</span>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
        <button onClick={onAdd} className="rounded-xl bg-[#D97706] px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#B45309]">Add to Cart</button>
        <button onClick={onView} aria-label={`View details for ${product.name}`} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-600 hover:text-emerald-700">Details</button>
      </div>
    </div>
  </article>;
}

export default function Storefront() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Products");
  const [crop, setCrop] = useState("All Crops");
  const [maxPrice, setMaxPrice] = useState("15000");
  const [sort, setSort] = useState("featured");
  const [selectedPacks, setSelectedPacks] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [quickView, setQuickView] = useState<FarmProduct | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", county: "", town: "", payment: "M-Pesa Paybill/Till" as PaymentMethod, notes: "" });
  const [receipt, setReceipt] = useState<{ reference: string; message: string; total: number } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("mastercare-cart-v1");
      if (saved) setCart(JSON.parse(saved) as CartLine[]);
    } catch { setCart([]); }
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem("mastercare-cart-v1", JSON.stringify(cart)); } catch { /* storage may be unavailable */ }
  }, [cart]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const searchable = [p.name, p.brand, p.activeIngredient, p.category, ...p.crops, ...p.targets].join(" ").toLowerCase();
      return (!term || searchable.includes(term))
        && (category === "All Products" || p.category === category)
        && (crop === "All Crops" || p.crops.includes(crop))
        && p.packSizes.some((pack) => pack.price <= Number(maxPrice));
    });
    if (sort === "low") list.sort((a, b) => Math.min(...a.packSizes.map((p) => p.price)) - Math.min(...b.packSizes.map((p) => p.price)));
    if (sort === "high") list.sort((a, b) => Math.max(...b.packSizes.map((p) => p.price)) - Math.max(...a.packSizes.map((p) => p.price)));
    return list;
  }, [query, category, crop, maxPrice, sort]);

  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const deliveryFee = /nairobi|kiambu|murang'a|muranga|nyeri|kirinyaga|nyandarua|embu|tharaka/i.test(customer.county) ? 250 : 650;
  const cartProduct = (line: CartLine) => products.find((p) => p.id === line.productId);
  const addToCart = (product: FarmProduct) => {
    const pack = product.packSizes.find((p) => p.label === (selectedPacks[product.id] ?? product.packSizes[0].label)) ?? product.packSizes[0];
    const key = product.id + "::" + pack.label;
    setCart((current) => {
      const existing = current.find((line) => line.key === key);
      return existing ? current.map((line) => line.key === key ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { key, productId: product.id, pack: pack.label, price: pack.price, quantity: 1 }];
    });
    setCartOpen(true);
  };
  const changeQty = (key: string, delta: number) => setCart((current) => current.map((line) => line.key === key ? { ...line, quantity: Math.max(1, line.quantity + delta) } : line));
  const removeLine = (key: string) => setCart((current) => current.filter((line) => line.key !== key));

  const prepareOrder = () => {
    const reference = "MCE-" + new Date().toISOString().slice(2, 10).replaceAll("-", "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    const fee = deliveryFee;
    const total = subtotal + fee;
    const items = cart.map((line) => {
      const p = cartProduct(line);
      return `• ${p?.name ?? line.productId} (${line.pack}) × ${line.quantity} — ${money(line.price * line.quantity)}`;
    }).join("\n");
    const message = [
      "Hello Mastercare Enterprises Limited Kenya, I would like to place this order:",
      `Order reference: ${reference}`,
      items,
      `Subtotal: ${money(subtotal)}`,
      `Delivery (${customer.county}): ${money(fee)}`,
      `TOTAL: ${money(total)}`,
      `Customer: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Delivery location: ${customer.town}, ${customer.county}`,
      `Payment preference: ${customer.payment}`,
      customer.notes ? `Notes: ${customer.notes}` : ""
    ].filter(Boolean).join("\n");
    setReceipt({ reference, message, total });
    setCheckoutOpen(false);
  };
  const openWhatsApp = (message: string) => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");

  const navCategories = ["All Products", ...categories];
  const selectCategory = (value: string) => { setCategory(value); setMobileMenu(false); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); };

  return <main className="min-h-screen bg-[#FAFDF7] pb-20 text-slate-800 md:pb-0">
    <div className="bg-[#052E16] text-[#FACC15] px-4 py-2 text-center text-[10px] font-semibold tracking-wide text-white sm:text-xs">
      Countrywide delivery in Kenya <span className="mx-2 text-lime-300">•</span> Genuine farm inputs <span className="mx-2 text-lime-300">•</span> Call / WhatsApp 0742 077 375
    </div>
    <section className="promo-marquee" aria-label="Featured agricultural product offers">
      <div className="promo-marquee__track">
        {[0, 1].map((copy) => (
          <div className="promo-marquee__group" key={copy} aria-hidden={copy === 1}>
            {([...products].sort((a, b) => discount(b.packSizes[0].price, b.packSizes[0].originalPrice) - discount(a.packSizes[0].price, a.packSizes[0].originalPrice)).slice(0, 10)).map((product) => {
              const pack = product.packSizes[0];
              const off = discount(pack.price, pack.originalPrice);
              return (
                <button
                  className="promo-marquee__item"
                  key={product.id}
                  type="button"
                  tabIndex={copy === 0 ? 0 : -1}
                  onClick={() => setQuickView(product)}
                  aria-label={`Quick view ${product.name}, ${money(pack.price)}, ${off}% off`}
                >
                  <span className="promo-marquee__icon" aria-hidden="true">{product.icon}</span>
                  <span className="promo-marquee__name">{product.name}</span>
                  <strong className="promo-marquee__price">{money(pack.price)}</strong>
                  <span className="promo-marquee__deal">{off >= 15 ? `${off}% OFF · HOT DEAL` : `${off}% OFF`}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </section>
    <header className="sticky top-0 z-40 border-b border-[#CA8A04]/25 bg-[#14532D] text-white shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-3 py-3 sm:px-6 lg:gap-7">
        <a href="#home" className="flex shrink-0 items-center gap-2.5" aria-label="Mastercare home">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#166534] text-2xl text-[#FACC15]">✳</span>
          <span className="hidden leading-tight sm:block"><strong className="block text-base font-black tracking-tight text-white">MASTERCARE</strong><small className="text-[9px] font-bold uppercase tracking-[.2em] text-[#FACC15]">Enterprises · Kenya</small></span>
        </a>
        <form className="relative order-3 flex w-full md:order-none md:flex-1" onSubmit={(e) => { e.preventDefault(); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }}>
          <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"><Icon name="search" /></span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products, crops, pests or active ingredients..." aria-label="Search products" className="min-w-0 w-full rounded-l-xl border border-[#FDE68A] bg-white py-3 pl-10 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#D97706] sm:text-sm" />
          <button type="submit" aria-label="Search catalogue" className="shrink-0 rounded-r-xl bg-[#D97706] px-4 text-white transition hover:bg-[#B45309]"><Icon name="search" /></button>
        </form>
        <a href="tel:+254742077375" className="hidden whitespace-nowrap text-xs font-bold text-slate-600 hover:text-emerald-700 xl:block">Call support<br/><span className="text-forest">0742 077 375</span></a>
        <button onClick={() => setCartOpen(true)} className="relative ml-auto flex shrink-0 items-center gap-2 rounded-xl bg-[#D97706] px-3 py-3 text-white transition hover:bg-[#B45309] md:ml-0" aria-label={`Open cart, ${itemCount} items`}>
          <Icon name="cart" /><span className="hidden text-xs font-bold sm:inline">Cart</span>
          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FACC15] px-1 text-[10px] font-black text-[#14532D]">{itemCount}</span>
        </button>
        <button className="ml-1 rounded-lg border border-slate-200 p-2 md:hidden" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle categories"><Icon name="menu"/></button>
      </div>
      <nav className="hidden border-t border-white/15 bg-[#166534] md:block">
        <div className="mx-auto flex max-w-[1440px] items-center gap-7 overflow-x-auto px-6 py-3 text-xs font-bold">
          {navCategories.map((item) => <button key={item} onClick={() => selectCategory(item)} className={`whitespace-nowrap transition hover:text-[#FACC15] ${category === item ? "text-[#FACC15]" : "text-white/90"}`}>{item}</button>)}
          <a href="#deals" className="ml-auto whitespace-nowrap rounded-full bg-[#FACC15] px-4 py-2 font-extrabold text-[#14532D]">⚡ Flash Deals</a>
        </div>
      </nav>
      {mobileMenu && <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-white p-3 md:hidden">{navCategories.map((item) => <button key={item} onClick={() => selectCategory(item)} className="rounded-lg bg-slate-50 px-3 py-3 text-left text-xs font-bold">{item}</button>)}</div>}
    </header>

    <section id="home" className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-6">
      <div className="grid gap-3 lg:grid-cols-[245px_1fr]">
        <aside className="hidden rounded-2xl border border-[#CA8A04]/30 bg-[#14532D] p-4 text-white shadow-sm lg:block">
          <h2 className="mb-3 text-xs font-black uppercase tracking-widest text-[#FACC15]">Shop by category</h2>
          {categories.map((c, i) => <button key={c} onClick={() => selectCategory(c)} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold text-white/90 transition hover:bg-[#166534] hover:text-[#FACC15]"><span className="text-lg">{["🌿","🐛","🍃","🌾","🌽","🚿"][i]}</span>{c}<span className="ml-auto text-slate-300">›</span></button>)}
          <div className="mt-4 rounded-xl bg-[#f1f7eb] p-4"><p className="text-xs font-extrabold text-forest">Need help choosing?</p><p className="mt-1 text-[11px] leading-5 text-slate-600">Tell our team your crop and challenge for product information.</p><a href="https://wa.me/254742077375" target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-black text-emerald-800">Chat with us →</a></div>
        </aside>
        <div className="hero-panel relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-2xl bg-[#174d34] p-6 text-white sm:min-h-[360px] sm:p-10 lg:min-h-[410px]">
          <div className="hero-orb absolute -right-10 -top-24 h-80 w-80 rounded-full border-[40px] border-white/5 sm:h-[460px] sm:w-[460px]" />
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex rounded-full border border-lime-200/30 bg-lime-200/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-lime-200">Planting season picks · Kenya</span>
            <h1 className="mt-5 max-w-lg text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">Plant with confidence.<br/><span className="text-lime-300">Grow with Mastercare.</span></h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/75">Explore crop protection, plant nutrition, certified seeds and practical farm equipment. Ask us about seasonal bundles and bulk agrovet orders.</p>
            <button onClick={() => selectCategory("All Products")} className="mt-6 rounded-xl bg-lime-300 px-6 py-3.5 text-xs font-black text-forest shadow-lg transition hover:bg-white">Shop all products <span className="ml-2">→</span></button>
          </div>
          <div className="relative z-10 mt-7 flex flex-wrap gap-2 text-[10px] font-semibold text-white/90 sm:gap-3">
            <span className="rounded-full bg-white/10 px-3 py-2">✓ Quality-focused sourcing</span><span className="rounded-full bg-white/10 px-3 py-2">✓ Kenya-wide delivery options</span><span className="rounded-full bg-white/10 px-3 py-2">✓ Helpful product guidance</span>
          </div>
          <div className="absolute bottom-12 right-12 hidden rotate-[-9deg] text-[145px] opacity-20 xl:block">🌾</div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        {[["🛡️","Genuine inputs","Ask for product and batch details"],["🚚","Delivery across Kenya","Courier and local delivery options"],["🌱","Farm support","Speak to our team before ordering"]].map(([icon,title,sub]) => <div key={title} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:gap-3 sm:p-4"><span className="text-xl sm:text-2xl">{icon}</span><span className="min-w-0"><strong className="block text-[10px] font-extrabold text-slate-800 sm:text-xs">{title}</strong><small className="mt-0.5 hidden text-[10px] text-slate-500 sm:block">{sub}</small></span></div>)}
      </div>
    </section>

    <section id="deals" className="mx-auto mt-8 max-w-[1440px] px-3 sm:px-6">
      <div className="flex items-center justify-between rounded-2xl border border-[#FDE68A] bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#FDE68A] px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3"><span className="text-2xl">⚡</span><div><h2 className="text-sm font-black text-[#874b00] sm:text-base">Farm input deals</h2><p className="text-[10px] text-[#9b6b2b]">Selected offers · Prices are indicative and subject to confirmation</p></div></div>
        <button onClick={() => { setSort("low"); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-lg bg-[#14532D] px-3 py-2 text-[10px] font-black text-[#FACC15] sm:px-4">Explore deals</button>
      </div>
    </section>

    <section id="catalog" className="mx-auto max-w-[1440px] px-3 py-9 sm:px-6 sm:py-12">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-emerald-700">The Mastercare collection</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Shop farm essentials</h2><p className="mt-1 text-xs text-slate-500">Browse products by crop, category or product name.</p></div>
        <span className="text-xs font-semibold text-slate-500">{filtered.length} products found</span>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-4 sm:p-4">
        <label className="text-[10px] font-bold text-slate-500">Category<select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-semibold text-slate-800"><option>All Products</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="text-[10px] font-bold text-slate-500">Crop type<select value={crop} onChange={(e) => setCrop(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-semibold text-slate-800"><option>All Crops</option>{cropTypes.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="text-[10px] font-bold text-slate-500">Max price (KES)<select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-semibold text-slate-800"><option value="15000">Any price</option><option value="1000">Under 1,000</option><option value="3000">Under 3,000</option><option value="6000">Under 6,000</option><option value="10000">Under 10,000</option></select></label>
        <label className="text-[10px] font-bold text-slate-500">Sort by<select value={sort} onChange={(e) => setSort(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-semibold text-slate-800"><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></label>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filtered.map((product) => <ProductCard key={product.id} product={product} selectedPack={selectedPacks[product.id] ?? product.packSizes[0].label} onPack={(pack) => setSelectedPacks((current) => ({ ...current, [product.id]: pack }))} onAdd={() => addToCart(product)} onView={() => setQuickView(product)} />)}
      </div>
      {filtered.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><p className="text-3xl">🔎</p><h3 className="mt-3 font-bold">No matching products</h3><p className="mt-1 text-sm text-slate-500">Try a different search or clear one of your filters.</p><button onClick={() => { setQuery(""); setCategory("All Products"); setCrop("All Crops"); setMaxPrice("15000"); }} className="mt-4 rounded-lg bg-forest px-4 py-2 text-xs font-bold text-white">Clear filters</button></div>}
      <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-[10px] leading-5 text-amber-900"><strong>Product and price notice:</strong> Catalog names, pack options, ratings and prices are illustrative catalogue content for storefront demonstration, not a confirmation of current stock, brand authorization, product registration or a binding offer. Confirm exact product identity, Kenyan PCPB/KEPHIS status where applicable, price, batch and label before payment. Never rely on a web listing as a pesticide dosage instruction.</p>
    </section>

    <section className="mx-auto max-w-[1440px] px-3 pb-12 sm:px-6">
      <div className="grid gap-4 rounded-3xl bg-forest p-6 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-9">
        <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-lime-300">Bulk & agrovet enquiries</p><h2 className="mt-2 text-2xl font-black">Need a larger farm or shop order?</h2><p className="mt-2 max-w-xl text-xs leading-6 text-white/70">Ask for a proforma invoice, availability confirmation and delivery quotation for your county.</p></div>
        <a href="https://wa.me/254742077375?text=Hello%20Mastercare%2C%20I%20would%20like%20a%20bulk%20or%20agrovet%20quotation." target="_blank" rel="noreferrer" className="rounded-xl bg-lime-300 px-5 py-3 text-center text-xs font-black text-forest">Request a quotation ↗</a>
      </div>
    </section>

    <footer className="bg-[#052E16] px-4 py-8 text-center text-[10px] leading-6 text-white/70">
      <strong className="text-sm text-white">MASTERCARE ENTERPRISES LIMITED KENYA</strong><p className="mt-1">Mfangano Street · +254 742 077 375 · info@mastercareenterpriselimitedkenya.com</p><p className="mt-3">Always read and follow the supplied product label. Verify PCPB registration and permitted uses for crop-protection products before purchase or application.</p><p className="mt-2">© {new Date().getFullYear()} Mastercare Enterprises Limited Kenya.</p>
    </footer>

    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#CA8A04]/40 bg-[#14532D] px-1 py-2 text-[#FACC15] shadow-[0_-5px_25px_rgba(0,0,0,.15)] md:hidden">
      {[["⌂","Home",() => window.scrollTo({ top: 0, behavior: "smooth" })],["▦","Categories",() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })],["⌕","Search",() => { document.querySelector<HTMLInputElement>('input[aria-label="Search products"]')?.focus(); window.scrollTo({ top: 0, behavior: "smooth" }); }],["🛒","Cart",() => setCartOpen(true)],["☏","WhatsApp",() => openWhatsApp("Hello Mastercare, I need help choosing farm inputs.")]].map(([icon,label,action]) => <button key={String(label)} onClick={action as () => void} className="flex flex-col items-center gap-1 text-[9px] font-bold text-slate-600"><span className="text-lg leading-5">{icon as string}</span>{label as string}</button>)}
    </nav>

    {quickView && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setQuickView(null); }}>
      <div role="dialog" aria-modal="true" aria-label={quickView.name + " details"} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
        <div className="mb-4 flex items-center justify-between"><span className="text-xs font-black uppercase tracking-widest text-emerald-700">Product information</span><button onClick={() => setQuickView(null)} className="rounded-full bg-slate-100 p-2"><Icon name="close"/></button></div>
        <div className="grid gap-5 sm:grid-cols-[.8fr_1.2fr]"><ProductArt product={quickView} large/><div><p className="text-xs font-bold text-emerald-700">{quickView.brand} · {quickView.category}</p><h2 className="mt-2 text-2xl font-black text-slate-900">{quickView.name}</h2><p className="mt-2 text-sm text-slate-500">{quickView.description}</p><p className="mt-3 text-xs"><strong>Active ingredient / composition:</strong> {quickView.activeIngredient}</p><p className="mt-2 text-xs"><strong>Target crops:</strong> {quickView.crops.join(", ")}</p><p className="mt-2 text-xs"><strong>Target pests / use:</strong> {quickView.targets.join(", ")}</p><div className="mt-4 flex flex-wrap gap-2">{quickView.packSizes.map((p) => <span key={p.label} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold">{p.label} · {money(p.price)}</span>)}</div></div></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-4"><h3 className="text-xs font-black">Dosage & use</h3><p className="mt-2 text-[11px] leading-5 text-slate-600">{quickView.dosage}</p></div><div className="rounded-xl bg-slate-50 p-4"><h3 className="text-xs font-black">Safety</h3><p className="mt-2 text-[11px] leading-5 text-slate-600">{quickView.safety}</p></div><div className="rounded-xl bg-slate-50 p-4"><h3 className="text-xs font-black">Compliance</h3><p className="mt-2 text-[11px] leading-5 text-slate-600">{quickView.compliance}</p></div></div>
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">This is general catalogue information, not a pesticide label or application recommendation. Confirm the original Kenyan label and current PCPB registration before purchase or use. For seeds, request current KEPHIS certification details.</p>
        <button onClick={() => { setQuickView(null); addToCart(quickView); }} className="mt-5 w-full rounded-xl bg-[#D97706] py-3.5 text-xs font-black text-white">Add to cart</button>
      </div>
    </div>}

    {cartOpen && <div className="fixed inset-0 z-[80] bg-slate-950/45" onMouseDown={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}>
      <aside role="dialog" aria-modal="true" aria-label="Shopping cart" className="ml-auto flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><div><h2 className="text-lg font-black">Your shopping cart</h2><p className="text-xs text-slate-500">{itemCount} item(s)</p></div><button onClick={() => setCartOpen(false)} className="rounded-full bg-slate-100 p-2"><Icon name="close"/></button></div>
        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? <div className="py-16 text-center"><span className="text-5xl">🛒</span><p className="mt-4 font-bold">Your cart is empty</p><p className="mt-1 text-xs text-slate-500">Add farm inputs to start an order.</p><button onClick={() => setCartOpen(false)} className="mt-5 rounded-xl bg-forest px-5 py-3 text-xs font-bold text-white">Continue shopping</button></div> : cart.map((line) => { const p = cartProduct(line); return <div key={line.key} className="flex gap-3 border-b border-slate-100 py-4"><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#edf5e8] text-3xl">{p?.icon ?? "🌱"}</div><div className="min-w-0 flex-1"><h3 className="text-xs font-bold">{p?.name}</h3><p className="mt-1 text-[10px] text-slate-500">{line.pack} · {money(line.price)} each</p><div className="mt-2 flex items-center gap-3"><button onClick={() => changeQty(line.key, -1)} className="rounded-md border p-1"><Icon name="minus"/></button><span className="text-xs font-bold">{line.quantity}</span><button onClick={() => changeQty(line.key, 1)} className="rounded-md border p-1"><Icon name="plus"/></button><button onClick={() => removeLine(line.key)} className="ml-auto text-[10px] font-bold text-rose-600">Remove</button></div></div><strong className="text-xs">{money(line.price * line.quantity)}</strong></div>; })}
        </div>
        {cart.length > 0 && <div className="border-t border-slate-200 p-5"><div className="flex justify-between text-sm"><span className="text-slate-500">Subtotal</span><strong>{money(subtotal)}</strong></div><p className="mt-2 text-[10px] text-slate-500">Delivery is calculated after you enter your county at checkout.</p><button onClick={() => { setCartOpen(false); setCheckoutOpen(true); }} className="mt-4 w-full rounded-xl bg-[#D97706] py-4 text-xs font-black text-white">Proceed to checkout</button><button onClick={() => setCartOpen(false)} className="mt-2 w-full py-2 text-xs font-bold text-slate-500">Continue shopping</button></div>}
      </aside>
    </div>}

    {checkoutOpen && <div className="fixed inset-0 z-[85] flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-4"><div role="dialog" aria-modal="true" aria-label="Checkout details" className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
      <div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Secure order enquiry</p><h2 className="mt-1 text-xl font-black">Delivery & checkout</h2></div><button onClick={() => setCheckoutOpen(false)} className="rounded-full bg-slate-100 p-2"><Icon name="close"/></button></div>
      <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); prepareOrder(); }}>
        <label className="block text-xs font-bold">Customer name<input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-emerald-600" placeholder="Your full name"/></label>
        <label className="block text-xs font-bold">Phone number<input required type="tel" pattern="[0-9+() -]{9,16}" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-emerald-600" placeholder="07XX XXX XXX"/></label>
        <div className="grid grid-cols-2 gap-3"><label className="text-xs font-bold">County<input required value={customer.county} onChange={(e) => setCustomer({ ...customer, county: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-emerald-600" placeholder="e.g. Nairobi"/></label><label className="text-xs font-bold">Town / delivery area<input required value={customer.town} onChange={(e) => setCustomer({ ...customer, town: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-emerald-600" placeholder="Town / estate"/></label></div>
        <label className="block text-xs font-bold">Payment preference<select value={customer.payment} onChange={(e) => setCustomer({ ...customer, payment: e.target.value as PaymentMethod })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"><option>M-Pesa Paybill/Till</option><option>Pay on Delivery</option><option>Proforma Invoice</option></select></label>
        <label className="block text-xs font-bold">Order notes (optional)<textarea value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} rows={2} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal" placeholder="Landmark, preferred delivery time, bulk requirements..."/></label>
        <div className="rounded-xl bg-[#f1f7ed] p-4 text-xs"><div className="flex justify-between"><span>Items subtotal</span><strong>{money(subtotal)}</strong></div><div className="mt-2 flex justify-between"><span>Estimated delivery</span><strong>{money(deliveryFee)}</strong></div><p className="mt-1 text-[10px] text-slate-500">Estimate: Nairobi / Central Kenya KES 250; other counties KES 650. Final courier charge is confirmed by our team.</p><div className="mt-3 flex justify-between border-t border-emerald-900/10 pt-3 text-sm"><strong>Estimated total</strong><strong className="text-emerald-800">{money(subtotal + deliveryFee)}</strong></div></div>
        <button type="submit" disabled={!cart.length} className="w-full rounded-xl bg-forest py-4 text-xs font-black text-white disabled:opacity-40">Generate order summary</button>
      </form>
      <p className="mt-3 text-[10px] leading-5 text-slate-500">This creates an order enquiry only. No payment is collected on this static website. M-Pesa payment instructions or invoice details will be confirmed by Mastercare through WhatsApp.</p>
    </div></div>}

    {receipt && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-3"><div role="dialog" aria-modal="true" aria-label="Order summary receipt" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><div className="text-center"><span className="text-4xl">🧾</span><h2 className="mt-2 text-xl font-black">Order summary ready</h2><p className="mt-1 text-xs text-slate-500">Reference: <strong>{receipt.reference}</strong></p></div><div className="my-5 rounded-xl bg-slate-50 p-4"><div className="flex justify-between text-sm"><span>Estimated total</span><strong className="text-emerald-800">{money(receipt.total)}</strong></div><p className="mt-2 text-[10px] leading-5 text-slate-500">Your order details are ready to send to Mastercare. The team will confirm product availability, final delivery cost and payment instructions.</p></div><button onClick={() => { openWhatsApp(receipt.message); setReceipt(null); setCart([]); }} className="w-full rounded-xl bg-[#14532D] py-4 text-xs font-black text-[#FACC15]">Confirm & send order via WhatsApp ↗</button><button onClick={() => setReceipt(null)} className="mt-2 w-full py-3 text-xs font-bold text-slate-500">Close receipt</button></div></div>}
  </main>;
}
