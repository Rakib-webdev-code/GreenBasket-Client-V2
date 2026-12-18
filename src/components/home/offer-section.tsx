import { Icon } from "@/components/ui/icon";

export function OfferSection() {
  return (
    <section className="offer-section site-container" id="offers">
      <div className="offer-card offer-green">
        <div className="offer-copy">
          <span className="eyebrow">THIS WEEK&apos;S SPECIAL</span>
          <h2>Freshness that<br />fits your budget.</h2>
          <p>Save more on your everyday grocery essentials.</p>
          <a href="#products" className="offer-button">Shop weekly deals <Icon name="arrow" size={17} /></a>
          <span className="offer-discount">UP TO <strong>25%</strong> OFF</span>
        </div>
        <div className="offer-photo offer-photo-one" />
        <span className="offer-decoration">✳</span>
      </div>
      <div className="offer-card offer-cream">
        <div className="offer-copy">
          <span className="eyebrow">A HEALTHIER CHOICE</span>
          <h2>Good food.<br />Good mood.</h2>
          <p>Bring home nature&apos;s goodness every day.</p>
          <a href="#categories" className="offer-button">Explore organic <Icon name="arrow" size={17} /></a>
        </div>
        <div className="offer-photo offer-photo-two" />
        <span className="organic-stamp">100%<br /><small>FRESH</small></span>
      </div>
    </section>
  );
}