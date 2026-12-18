import { Icon } from "@/components/ui/icon";

export function WhyChooseUsSection() {
  return (
    <section className="section why-section" id="about">
      <div className="site-container why-layout">
        <div className="why-visual">
          <div className="why-main-image" />
          <div className="why-floating-card">
            <span>🌱</span>
            <div><strong>Freshness first</strong><small>From farm to family</small></div>
          </div>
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
  );
}