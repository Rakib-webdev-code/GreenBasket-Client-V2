"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { Product } from "./home-data";

interface ProductSectionProps {
  products: Product[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  cart: Record<string, number>;
  onAddToCart: (id: string) => void;
  onClearFilters: () => void;
  isLoading?: boolean;
  error?: string | null;
}

const filterCategories = [
  "All",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat & Fish",
  "Bakery",
  "Beverages",
];

export function ProductSection({
  products,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
  cart,
  onAddToCart,
  onClearFilters,
  isLoading = false,
  error = null,
}: ProductSectionProps) {
  return (
    <section className="section products-section" id="products">
      <div className="site-container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Our fresh <span>picks</span></h2>
            <p>Fresh from trusted sources to your table.</p>
          </div>
          <Link href="/products" className="text-link">
            View all products <Icon name="arrow" size={17} />
          </Link>
        </div>

        <div className="product-toolbar">
          <div className="filter-tabs">
            {filterCategories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? "filter-tab active" : "filter-tab"}
                onClick={() => onCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <label className="product-search">
            <Icon name="search" size={17} />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Find a product..."
            />
          </label>
        </div>

        {isLoading ? (
          <div className="empty-products" aria-live="polite">
            <p>Loading fresh products...</p>
          </div>
        ) : error ? (
          <div className="empty-products" role="alert">
            <h3>Products could not be loaded</h3>
            <p>{error}</p>
          </div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  <Link
                    href={`/products/${encodeURIComponent(String(product.id))}`}
                    className="product-image-link"
                    aria-label={`View ${product.name} details`}
                  >
                    <div
                      className="product-image"
                      style={{ backgroundImage: `url("${product.image}")` }}
                    />
                  </Link>
                  <span className="product-tag">{product.tag || "FRESH"}</span>
                  <button
                    className="quick-add"
                    onClick={() => onAddToCart(String(product.id))}
                    disabled={product.isAvailable === false}
                    type="button"
                  >
                    <Icon name="plus" size={17} /> {product.isAvailable === false ? "Out of stock" : "Quick add"}
                  </button>
                </div>

                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p className="mt-1 text-xs text-gray-500">Store: {product.storeName ?? "Partner store"}</p>
                  <p className={`mt-1 text-xs font-semibold ${product.isAvailable === false ? "text-red-600" : "text-green-700"}`}>
                    {product.isAvailable === false ? "Currently unavailable" : `${product.stock ?? "In stock"} ${product.stock === undefined ? "" : `${product.unit} available`}`}
                  </p>
                  <div className="product-bottom">
                    <div>
                      <strong>৳{product.price}</strong>
                      {product.oldPrice > product.price ? (
                        <del>৳{product.oldPrice}</del>
                      ) : null}
                      <small> / {product.unit}</small>
                    </div>
                    <button
                      className="add-button"
                      onClick={() => onAddToCart(String(product.id))}
                      aria-label={`Add ${product.name} to cart`}
                      disabled={product.isAvailable === false}
                      type="button"
                    >
                      <Icon name="plus" size={20} />
                    </button>
                  </div>
                  <div className="product-card-actions">
                    <Link
                      className="text-link"
                      href={`/products/${encodeURIComponent(String(product.id))}`}
                    >
                      View details <Icon name="arrow" size={15} />
                    </Link>
                    {cart[String(product.id)] ? (
                      <span className="added-label">
                        <Icon name="check" size={13} />
                        {cart[String(product.id)]} in cart
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-products">
            <span>🛒</span>
            <h3>No products found</h3>
            <p>
              {search || activeCategory !== "All"
                ? "Try another search or choose a different category."
                : "Fresh products will appear here when a store publishes its products."}
            </p>
            <button className="primary-button" onClick={onClearFilters} type="button">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}