"use client";

import { useMemo, useState, type FormEvent } from "react";

const slides = [
  {
    eyebrow: "FRESHNESS YOU CAN TRUST",
    title: "Fresh groceries,\nstraight to your door.",
    description:
      "Shop fresh fruits, vegetables and everyday essentials. Quality groceries, delivered with care.",
    button: "Shop fresh groceries",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1400&auto=format&fit=crop&q=85",
    background: "linear-gradient(100deg, #102d20 0%, #173d2b 48%, #173d2b55 100%)",
  },
  {
    eyebrow: "GOOD FOOD, BETTER LIVING",
    title: "Eat better.\nLive a little greener.",
    description:
      "Discover handpicked organic produce and everyday essentials for a healthier lifestyle.",
    button: "Explore fresh picks",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1400&auto=format&fit=crop&q=85",
    background: "linear-gradient(100deg, #173b2b 0%, #244d34 48%, #244d3455 100%)",
  },
  {
    eyebrow: "DEALS MADE FOR YOU",
    title: "More freshness.\nLess spending.",
    description:
      "Enjoy exciting weekly offers on your favourite groceries. Fresh choices at better prices.",
    button: "Discover offers",
    image:
      "https://images.unsplash.com/photo-1543168256-418811576931?w=1400&auto=format&fit=crop&q=85",
    background: "linear-gradient(100deg, #293b20 0%, #40552b 48%, #40552b55 100%)",
  },
];

const categories = [
  { name: "Vegetables", icon: "🥬", count: "Fresh picks", color: "#eaf4df" },
  { name: "Fruits", icon: "🍎", count: "Nature's sweets", color: "#fff0e7" },
  { name: "Dairy", icon: "🥛", count: "Daily essentials", color: "#eaf2fa" },
  { name: "Meat & Fish", icon: "🐟", count: "Quality protein", color: "#fcebe9" },
  { name: "Bakery", icon: "🍞", count: "Freshly baked", color: "#fbf0dc" },
  { name: "Beverages", icon: "🥤", count: "Refresh yourself", color: "#eeeafa" },
];

const products = [
  {
    id: 1,
    name: "Fresh Red Tomatoes",
    category: "Vegetables",
    price: 45,
    unit: "500g",
    oldPrice: 55,
    tag: "10% OFF",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    name: "Organic Green Broccoli",
    category: "Vegetables",
    price: 85,
    unit: "1 piece",
    oldPrice: 100,
    tag: "15% OFF",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    name: "Sweet Fresh Oranges",
    category: "Fruits",
    price: 120,
    unit: "1 kg",
    oldPrice: 140,
    tag: "BEST SELLER",
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1547514701-42782101795e?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    name: "Fresh Red Apples",
    category: "Fruits",
    price: 180,
    unit: "1 kg",
    oldPrice: 210,
    tag: "14% OFF",
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    name: "Farm Fresh Milk",
    category: "Dairy",
    price: 90,
    unit: "1 litre",
    oldPrice: 100,
    tag: "FRESH",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 6,
    name: "Fresh Whole Fish",
    category: "Meat & Fish",
    price: 320,
    unit: "1 kg",
    oldPrice: 350,
    tag: "FRESH PICK",
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 7,
    name: "Fresh Bakery Bread",
    category: "Bakery",
    price: 65,
    unit: "1 loaf",
    oldPrice: 75,
    tag: "POPULAR",
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: 8,
    name: "Fresh Orange Juice",
    category: "Beverages",
    price: 110,
    unit: "1 bottle",
    oldPrice: 130,
    tag: "15% OFF",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&auto=format&fit=crop&q=80",
  },
];

function Icon({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    cart: <><path d="M3 3h2l2.4 11.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    arrow: <><path d="M5 12h14M12 5l7 7-7 7" /></>,
    truck: <><path d="M3 6h12v12H3zM15 10h4l3 3v5h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="18.5" cy="18" r="1.5" /></>,
    leaf: <><path d="M20 4c-8 0-15 3-15 10a6 6 0 0 0 6 6c7 0 10-8 9-16Z" /><path d="M4 21c3-6 7-9 13-13" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    heart: <path d="M20.8 8.5c0 5.5-8.8 11-8.8 11s-8.8-5.5-8.8-11a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" />,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  };

  return <svg {...common}>{paths[name] ?? paths.leaf}</svg>;
}

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

  function addToCart(id: number) {
    setCart((previous) => ({
      ...previous,
      [id]: (previous[id] ?? 0) + 1,
    }));
  }

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  const slide = slides[activeSlide];

  return (
    <main>
      <div className="announcement">
        <div className="site-container announcement-inner">
          <span>Fresh groceries, delivered with love.</span>
          <span className="announcement-right">
            <span>Free delivery on orders over ৳999</span>
            <span className="announcement-divider">|</span>
            <span>Need help? +880 1700-000000</span>
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="site-container header-inner">
          <a href="#" className="brand" aria-label="GreenBasket home">
            <span className="brand-mark"><Icon name="leaf" size={25} /></span>
            <span className="brand-name">green<span>basket</span><small>FRESHNESS EVERY DAY</small></span>
          </a>

          <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
            <a className="nav-link active" href="#">Home</a>
            <a className="nav-link" href="#categories">Categories</a>
            <a className="nav-link" href="#products">Shop</a>
            <a className="nav-link" href="#offers">Offers</a>
            <a className="nav-link" href="#about">About us</a>
          </nav>

          <div className="header-actions">
            <label className="header-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                placeholder="Search groceries..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
                }}
                aria-label="Search groceries"
              />
            </label>
            <button className="icon-button cart-button" aria-label={`Shopping cart, ${cartCount} items`} onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
              <Icon name="cart" />
              <span className="cart-count">{cartCount}</span>
            </button>
            <a className="account-button" href="/login">
              <Icon name="user" size={18} />
              <span>Account</span>
            </a>
            <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      <section className="hero-section" style={{ background: slide.background }}>
        <div className="hero-image" style={{ backgroundImage: `url("${slide.image}")` }} />
        <div className="site-container hero-content">
          <div className="hero-copy" key={activeSlide}>
            <span className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> {slide.eyebrow}</span>
            <h1>{slide.title}</h1>
            <p>{slide.description}</p>
            <a href="#products" className="primary-button">
              {slide.button} <Icon name="arrow" size={18} />
            </a>
            <div className="hero-trust">
              <div className="avatar-stack">
                <span>👩🏻</span><span>👨🏽</span><span>👩🏾</span>
              </div>
              <div><strong>10,000+</strong><small>Happy customers</small></div>
              <span className="trust-divider" />
              <div className="hero-rating"><strong>★★★★★</strong><small>4.9/5 customer rating</small></div>
            </div>
          </div>
        </div>
        <div className="hero-controls">
          <button aria-label="Previous slide" onClick={() => setActiveSlide((activeSlide + slides.length - 1) % slides.length)}>←</button>
          <div className="hero-dots">
            {slides.map((item, index) => (
              <button key={item.eyebrow} aria-label={`Go to slide ${index + 1}`} className={activeSlide === index ? "selected" : ""} onClick={() => setActiveSlide(index)} />
            ))}
          </div>
          <button aria-label="Next slide" onClick={() => setActiveSlide((activeSlide + 1) % slides.length)}>→</button>
        </div>
        <div className="hero-slide-number"><strong>0{activeSlide + 1}</strong> / 0{slides.length}</div>
      </section>

      <section className="benefit-strip">
        <div className="site-container benefit-grid">
          <div className="benefit-item"><span className="benefit-icon"><Icon name="truck" /></span><div><strong>Fast delivery</strong><small>At your doorstep</small></div></div>
          <div className="benefit-item"><span className="benefit-icon"><Icon name="leaf" /></span><div><strong>100% fresh</strong><small>Quality you can trust</small></div></div>
          <div className="benefit-item"><span className="benefit-icon"><Icon name="shield" /></span><div><strong>Secure payment</strong><small>Safe checkout always</small></div></div>
          <div className="benefit-item"><span className="benefit-icon"><Icon name="clock" /></span><div><strong>Easy returns</strong><small>Hassle-free support</small></div></div>
        </div>
      </section>

      <section className="section site-container" id="categories">
        <div className="section-heading">
          <div><span className="eyebrow">WHAT ARE YOU LOOKING FOR?</span><h2>Shop by <span>category</span></h2><p>Everything fresh, all in one place.</p></div>
          <a href="#products" className="text-link">Explore all categories <Icon name="arrow" size={17} /></a>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button className="category-card" key={category.name} onClick={() => { setActiveCategory(category.name); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}>
              <span className="category-illustration" style={{ backgroundColor: category.color }}>{category.icon}</span>
              <strong>{category.name}</strong>
              <small>{category.count}</small>
              <span className="category-arrow"><Icon name="arrow" size={16} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="section products-section" id="products">
        <div className="site-container">
          <div className="section-heading">
            <div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>Our fresh <span>picks</span></h2><p>Fresh from trusted sources to your table.</p></div>
            <a href="#products" className="text-link">View all products <Icon name="arrow" size={17} /></a>
          </div>
          <div className="product-toolbar">
            <div className="filter-tabs">
              {["All", "Vegetables", "Fruits", "Dairy", "Meat & Fish", "Bakery", "Beverages"].map((category) => (
                <button key={category} className={activeCategory === category ? "filter-tab active" : "filter-tab"} onClick={() => setActiveCategory(category)}>{category}</button>
              ))}
            </div>
            <label className="product-search"><Icon name="search" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a product..." /></label>
          </div>

          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrap">
                    <div className="product-image" style={{ backgroundImage: `url("${product.image}")` }} />
                    <span className="product-tag">{product.tag}</span>
                    <button className="wishlist-button" aria-label={`Add ${product.name} to wishlist`}><Icon name="heart" size={18} /></button>
                    <button className="quick-add" onClick={() => addToCart(product.id)}><Icon name="plus" size={17} /> Quick add</button>
                  </div>
                  <div className="product-info">
                    <span className="product-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <div className="product-rating"><span>★</span> {product.rating} <small>(Verified quality)</small></div>
                    <div className="product-bottom">
                      <div><strong>৳{product.price}</strong><del>৳{product.oldPrice}</del><small> / {product.unit}</small></div>
                      <button className="add-button" onClick={() => addToCart(product.id)} aria-label={`Add ${product.name} to cart`}><Icon name="plus" size={20} /></button>
                    </div>
                    {cart[product.id] ? <span className="added-label"><Icon name="check" size={13} /> {cart[product.id]} added to cart</span> : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-products"><span>🥬</span><h3>No products found</h3><p>Try another search or choose a different category.</p><button className="primary-button" onClick={() => { setSearch(""); setActiveCategory("All"); }}>Clear filters</button></div>
          )}
        </div>
      </section>

      <section className="offer-section site-container" id="offers">
        <div className="offer-card offer-green">
          <div className="offer-copy"><span className="eyebrow">THIS WEEK&apos;S SPECIAL</span><h2>Freshness that<br />fits your budget.</h2><p>Save more on your everyday grocery essentials.</p><a href="#products" className="offer-button">Shop weekly deals <Icon name="arrow" size={17} /></a><span className="offer-discount">UP TO <strong>25%</strong> OFF</span></div>
          <div className="offer-photo offer-photo-one" />
          <span className="offer-decoration">✳</span>
        </div>
        <div className="offer-card offer-cream">
          <div className="offer-copy"><span className="eyebrow">A HEALTHIER CHOICE</span><h2>Good food.<br />Good mood.</h2><p>Bring home nature&apos;s goodness every day.</p><a href="#categories" className="offer-button">Explore organic <Icon name="arrow" size={17} /></a></div>
          <div className="offer-photo offer-photo-two" />
          <span className="organic-stamp">100%<br /><small>FRESH</small></span>
        </div>
      </section>

      <section className="section why-section" id="about">
        <div className="site-container why-layout">
          <div className="why-visual">
            <div className="why-main-image" />
            <div className="why-floating-card"><span>🌱</span><div><strong>Freshness first</strong><small>From farm to family</small></div></div>
            <div className="why-experience"><strong>100%</strong><small>Quality<br />guaranteed</small></div>
          </div>
          <div className="why-content">
            <span className="eyebrow">THE GREENBASKET PROMISE</span>
            <h2>Fresh choices for a <span>better everyday.</span></h2>
            <p className="why-intro">We believe good food should be fresh, accessible and easy to enjoy. That&apos;s why we bring quality groceries closer to your home.</p>
            <div className="why-points">
              <div><span><Icon name="leaf" /></span><div><strong>Carefully selected freshness</strong><p>Quality produce selected with care from trusted sources.</p></div></div>
              <div><span><Icon name="truck" /></span><div><strong>Delivered to your doorstep</strong><p>Convenient grocery shopping without the extra trip.</p></div></div>
              <div><span><Icon name="heart" /></span><div><strong>Made for your family</strong><p>Everyday essentials that make mealtime a little better.</p></div></div>
            </div>
            <a href="#categories" className="primary-button">Discover GreenBasket <Icon name="arrow" size={18} /></a>
          </div>
        </div>
      </section>

      <section className="community-section">
        <div className="site-container community-inner">
          <div><span className="eyebrow">GROW WITH US</span><h2>Good food brings us <span>together.</span></h2><p>Join a community that makes fresher choices every day.</p></div>
          <div className="community-stats">
            <div><strong>10k+</strong><small>Happy customers</small></div>
            <div><strong>500+</strong><small>Fresh products</small></div>
            <div><strong>50+</strong><small>Trusted partners</small></div>
          </div>
        </div>
      </section>

      <section className="newsletter-section site-container">
        <div className="newsletter-card">
          <div className="newsletter-copy"><span className="eyebrow">A LITTLE FRESHNESS IN YOUR INBOX</span><h2>Fresh deals, delivered to <span>you.</span></h2><p>Subscribe for weekly offers, seasonal picks and grocery inspiration.</p></div>
          <form className="newsletter-form" onSubmit={subscribe}>
            {subscribed ? <div className="subscribe-success"><Icon name="check" /> Thanks for subscribing!</div> : <><div className="newsletter-input"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email address" aria-label="Email address" /><button type="submit">Subscribe <Icon name="arrow" size={17} /></button></div><small>We respect your inbox. Unsubscribe anytime.</small></>}
          </form>
          <span className="newsletter-decoration">✳</span>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-container footer-main">
          <div className="footer-brand"><a href="#" className="brand"><span className="brand-mark"><Icon name="leaf" size={25} /></span><span className="brand-name">green<span>basket</span><small>FRESHNESS EVERY DAY</small></span></a><p>Fresh groceries, thoughtful choices and a little more goodness in every basket.</p><div className="social-links"><a href="#" aria-label="Facebook">f</a><a href="#" aria-label="Instagram">◎</a><a href="#" aria-label="YouTube">▶</a></div></div>
          <div className="footer-column"><h4>Explore</h4><a href="#categories">Categories</a><a href="#products">Shop groceries</a><a href="#offers">Special offers</a><a href="#about">About us</a></div>
          <div className="footer-column"><h4>Customer care</h4><a href="/login">My account</a><a href="#products">My cart</a><a href="#">Delivery information</a><a href="#">Contact support</a></div>
          <div className="footer-column footer-contact"><h4>Get in touch</h4><p>📍 Dhaka, Bangladesh</p><p>☎ +880 1700-000000</p><p>✉ hello@greenbasket.com</p><span className="payment-label">SECURE PAYMENT</span><div className="payment-methods"><span>VISA</span><span>MC</span><span>SSL</span><span>COD</span></div></div>
        </div>
        <div className="footer-bottom"><div className="site-container footer-bottom-inner"><span>© 2026 GreenBasket. All rights reserved.</span><span>Made with care for fresher living. 🌱</span></div></div>
      </footer>

      {cartCount > 0 && <div className="cart-toast"><span><Icon name="cart" size={18} /> <strong>{cartCount} {cartCount === 1 ? "item" : "items"}</strong> in your basket</span><a href="/cart">View cart <Icon name="arrow" size={15} /></a></div>}
    </main>
  );
}
