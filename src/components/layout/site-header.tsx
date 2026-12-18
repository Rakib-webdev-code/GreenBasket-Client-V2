"use client";

import { Icon } from "../ui/icon";

interface SiteHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  menuOpen: boolean;
  onMenuToggle: () => void;
}

export function SiteHeader({
  search,
  onSearchChange,
  cartCount,
  menuOpen,
  onMenuToggle,
}: SiteHeaderProps) {
  return (
    <>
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
                  onSearchChange(event.target.value);
                  document.getElementById("products")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                aria-label="Search groceries"
              />
            </label>

            <button
              className="icon-button cart-button"
              aria-label={`Shopping cart, ${cartCount} items`}
              onClick={() =>
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              <Icon name="cart" />
              <span className="cart-count">{cartCount}</span>
            </button>

            <a className="account-button" href="/login">
              <Icon name="user" size={18} />
              <span>Account</span>
            </a>

            <button
              className="mobile-menu-button"
              onClick={onMenuToggle}
              aria-label="Toggle navigation"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}