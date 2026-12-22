import Link from "next/link";
import { Icon } from "../ui/icon";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark"><Icon name="leaf" size={25} /></span>
            <span className="brand-name">green<span>basket</span><small>FRESHNESS EVERY DAY</small></span>
          </Link>
          <p>Fresh groceries, thoughtful choices and a little more goodness in every basket.</p>
          <div className="social-links">
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">f</a>
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">◎</a>
            <a href="https://www.youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">▶</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Explore</h4>
          <Link href="/#categories">Categories</Link>
          <Link href="/products">Shop groceries</Link>
          <Link href="/#offers">Special offers</Link>
          <Link href="/#about">About us</Link>
        </div>

        <div className="footer-column">
          <h4>Customer care</h4>
          <Link href="/login">My account</Link>
          <Link href="/cart">My cart</Link>
          <Link href="/#about">Delivery information</Link>
          <a href="mailto:hello@greenbasket.com">Contact support</a>
        </div>

        <div className="footer-column footer-contact">
          <h4>Get in touch</h4>
          <p>📍 Dhaka, Bangladesh</p>
          <p>☎ +880 1700-000000</p>
          <p>✉ hello@greenbasket.com</p>
          <span className="payment-label">SECURE PAYMENT</span>
          <div className="payment-methods">
            <span>VISA</span><span>MC</span><span>SSL</span><span>COD</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="site-container footer-bottom-inner">
          <span>© 2026 GreenBasket. All rights reserved.</span>
          <span>Made with care for fresher living. 🌱</span>
        </div>
      </div>
    </footer>
  );
}