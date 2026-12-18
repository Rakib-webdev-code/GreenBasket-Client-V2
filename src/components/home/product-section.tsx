"use client";

import { Icon } from "@/components/ui/icon";
import type { Product } from "./home-data";

interface ProductSectionProps {
  products: Product[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  cart: Record<number, number>;
  onAddToCart: (id: number) => void;
  onClearFilters: () => void;
}

const filterCategories = ["All", "Vegetables", "Fruits", "Dairy", "Meat & Fish", "Bakery", "Beverages"];

export function ProductSection({
  products,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
  cart,
  onAddToCart,
  onClearFilters,
}: ProductSectionProps) {
  return (
    <section className="section products-section" id="products">
      <div className="site-container">
        <div className="section-heading">
          <div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>Our fresh <span>picks</span></h2><p>Fresh from trusted sources to your table.</p></div>
          <a href="#products" className="text-link">View all products <Icon name="arrow" size={17} /></a>
        </div>
        <div className="product-toolbar">
          <div className="filter-tabs">
            {filterCategories.map((category) => (
              <button key={category} className={activeCategory === category ? "filter-tab active" : "filter-tab"} onClick={() => onCategoryChange(category)}>{category}</button>
            ))}
          </div>
          <label className="product-search"><Icon name="search" size={17} /><input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Find a product..." /></label>
        </div>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  <div className="product-image" style={{ backgroundImage: `url("${product.image}")` }} />
                  <span className="product-tag">{product.tag}</span>
                  <button className="wishlist-button" aria-label={`Add ${product.name} to wishlist`}><Icon name="heart" size={18} /></button>
                  <button className="quick-add" onClick={() => onAddToCart(product.id)}><Icon name="plus" size={17} /> Quick add</button>
                </div>
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <div className="product-rating"><span>★</span> {product.rating} <small>(Verified quality)</small></div>
                  <div className="product-bottom">
                    <div><strong>৳{product.price}</strong><del>৳{product.oldPrice}</del><small> / {product.unit}</small></div>
                    <button className="add-button" onClick={() => onAddToCart(product.id)} aria-label={`Add ${product.name} to cart`}><Icon name="plus" size={20} /></button>
                  </div>
                  {cart[product.id] ? <span className="added-label"><Icon name="check" size={13} /> {cart[product.id]} added to cart</span> : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-products"><span>🥬</span><h3>No products found</h3><p>Try another search or choose a different category.</p><button className="primary-button" onClick={onClearFilters}>Clear filters</button></div>
        )}
      </div>
    </section>
  );
}