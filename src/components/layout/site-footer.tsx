import { Icon } from "../ui/icon";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container footer-main">
        <div className="footer-brand">
          <a href="#" className="brand">
            <span className="brand-mark"><Icon name="leaf" size={25} /></span>
            <span className="brand-name">green<span>basket</span><small>FRESHNESS EVERY DAY</small></span>
          </a>
          <p>Fresh groceries, thoughtful choices and a little more goodness in every basket.</p>
          <div className="social-links">
            <a href="#" aria-label="Facebook">f</a>
            <a href="#" aria-label="Instagram">◎</a>
            <a href="#" aria-label="YouTube">▶</a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Explore</h4>
          <a href="#categories">Categories</a>
          <a href="#products">Shop groceries</a>
          <a href="#offers">Special offers</a>
          <a href="#about">About us</a>
        </div>

        <div className="footer-column">
          <h4>Customer care</h4>
          <a href="/login">My account</a>
          <a href="#products">My cart</a>
          <a href="#">Delivery information</a>
          <a href="#">Contact support</a>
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