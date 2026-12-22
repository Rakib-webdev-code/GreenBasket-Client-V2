"use client";

import { Icon } from "@/components/ui/icon";
import { slides } from "./home-data";

interface HeroSectionProps {
  activeSlide: number;
  onSlideChange: (index: number) => void;
}

export function HeroSection({ activeSlide, onSlideChange }: HeroSectionProps) {
  const slide = slides[activeSlide];

  return (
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
            <div><strong>Local stores</strong><small>Shop in one place</small></div>
            <span className="trust-divider" />
            <div className="hero-rating"><strong>Secure checkout</strong><small>COD or online payment</small></div>
          </div>
        </div>
      </div>
      <div className="hero-controls">
        <button aria-label="Previous slide" onClick={() => onSlideChange((activeSlide + slides.length - 1) % slides.length)}>←</button>
        <div className="hero-dots">
          {slides.map((item, index) => (
            <button key={item.eyebrow} aria-label={`Go to slide ${index + 1}`} className={activeSlide === index ? "selected" : ""} onClick={() => onSlideChange(index)} />
          ))}
        </div>
        <button aria-label="Next slide" onClick={() => onSlideChange((activeSlide + 1) % slides.length)}>→</button>
      </div>
      <div className="hero-slide-number"><strong>0{activeSlide + 1}</strong> / 0{slides.length}</div>
    </section>
  );
}