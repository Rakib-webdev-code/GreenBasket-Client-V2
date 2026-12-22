"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useCartStore } from "@/features/cart/cart-store";
import { useProducts } from "@/features/products/use-products";
import { Icon } from "@/components/ui/icon";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { OfferSection } from "@/components/home/offer-section";
import { WhyChooseUsSection } from "@/components/home/why-choose-us-section";
import { CommunitySection } from "@/components/home/community-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { HeroSection } from "@/components/home/hero-section";
import { slides } from "@/components/home/home-data";
import { BenefitStrip } from "@/components/home/benefit-strip";
import { CategorySection } from "@/components/home/category-section";
import { ProductSection } from "@/components/home/product-section";
import type { Product } from "@/components/home/home-data";
import { GroceryAssistant } from "@/components/ai/grocery-assistant";
import { Reveal } from "@/components/ui/reveal";

export default function Home() {
  const router = useRouter();
  const { data: user, isPending: authPending } = useCurrentUser();
  const cart = useCartStore((state) => state.items);
  const addCartItem = useCartStore((state) => state.addItem);

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => setActiveSlide((index) => (index + 1) % slides.length),
      6000,
    );
    return () => window.clearTimeout(timer);
  }, [activeSlide]);

  const productsQuery = useProducts(search);
  const visibleProducts = useMemo<Product[]>(() => {
    const apiProducts = productsQuery.data?.products ?? [];

    return apiProducts
      .filter((product) =>
        activeCategory === "All" ||
        product.categoryId?.name === activeCategory
      )
      .map((product) => ({
        id: product._id,
        name: product.name,
        category: product.categoryId?.name ?? "Grocery",
        price: product.price,
        unit: product.unit,
        oldPrice: product.compareAtPrice ?? product.price,
        tag: product.isFeatured ? "FEATURED" : "FRESH",
        rating: 0,
        image: product.images?.[0] ?? "",
        storeName: typeof product.storeId === "object" ? product.storeId.name : "Partner store",
        stock: product.stock,
        isAvailable: product.isActive && product.stock > 0,
      }));
  }, [productsQuery.data?.products, activeCategory]);

  const discountedProducts = useMemo<Product[]>(() => {
    const apiProducts = productsQuery.data?.products ?? [];
    return apiProducts
      .filter((product) => product.isActive && product.stock > 0 && (product.compareAtPrice ?? 0) > product.price)
      .map((product) => ({
        id: product._id,
        name: product.name,
        category: product.categoryId?.name ?? "Grocery",
        price: product.price,
        unit: product.unit,
        oldPrice: product.compareAtPrice ?? product.price,
        tag: "SPECIAL OFFER",
        rating: 0,
        image: product.images?.[0] ?? "",
        storeName: typeof product.storeId === "object" ? product.storeId.name : "Partner store",
        stock: product.stock,
        isAvailable: product.isActive && product.stock > 0,
      }));
  }, [productsQuery.data?.products]);

  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);

  function addToCart(id: string) {
    if (authPending) return;

    if (!user) {
      const returnPath = `/?addToCart=${encodeURIComponent(id)}`;
      router.push(`/login?next=${encodeURIComponent(returnPath)}`);
      return;
    }

    addCartItem(id);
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
      <Reveal><BenefitStrip /></Reveal>
      <Reveal><CategorySection onCategorySelect={setActiveCategory} /></Reveal>

      <Reveal>
        <ProductSection
          products={visibleProducts}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          search={search}
          onSearchChange={setSearch}
          cart={cart}
          onAddToCart={addToCart}
          onClearFilters={() => {
            setSearch("");
            setActiveCategory("All");
          }}
          isLoading={productsQuery.isPending}
          error={productsQuery.error instanceof Error ? productsQuery.error.message : null}
        />
      </Reveal>

      <Reveal><OfferSection offers={discountedProducts} /></Reveal>
      <Reveal><WhyChooseUsSection /></Reveal>
      <Reveal><CommunitySection /></Reveal>
      <Reveal><NewsletterSection /></Reveal>
      <SiteFooter />
      <GroceryAssistant />

      {cartCount > 0 && (
        <div className="cart-toast">
          <span>
            <Icon name="cart" size={18} />
            <strong>{cartCount} {cartCount === 1 ? "item" : "items"}</strong> in your basket
          </span>
          <a href="/cart">
            View cart <Icon name="arrow" size={15} />
          </a>
        </div>
      )}
    </main>
  );
}