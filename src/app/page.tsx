"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { OfferSection } from "@/components/home/offer-section";
import { WhyChooseUsSection } from "@/components/home/why-choose-us-section";
import { CommunitySection } from "@/components/home/community-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { HeroSection } from "@/components/home/hero-section";
import { BenefitStrip } from "@/components/home/benefit-strip";
import { CategorySection } from "@/components/home/category-section";
import { ProductSection } from "@/components/home/product-section";
import { products } from "@/components/home/home-data";

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [menuOpen, setMenuOpen] = useState(false);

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
return (
    <main>
      <SiteHeader
        search={search}
        onSearchChange={setSearch}
        cartCount={cartCount}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen(!menuOpen)}
      />


      <HeroSection activeSlide={activeSlide} onSlideChange={setActiveSlide} />

      <BenefitStrip />

      <CategorySection onCategorySelect={setActiveCategory} />

      <ProductSection products={visibleProducts} activeCategory={activeCategory} onCategoryChange={setActiveCategory} search={search} onSearchChange={setSearch} cart={cart} onAddToCart={addToCart} onClearFilters={() => { setSearch(""); setActiveCategory("All"); }} />

      <OfferSection />

      <WhyChooseUsSection />

      <CommunitySection />

      <NewsletterSection />



      <SiteFooter />
      {cartCount > 0 && <div className="cart-toast"><span><Icon name="cart" size={18} /> <strong>{cartCount} {cartCount === 1 ? "item" : "items"}</strong> in your basket</span><a href="/cart">View cart <Icon name="arrow" size={15} /></a></div>}
    </main>
  );
}
