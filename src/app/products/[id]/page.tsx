"use client";
import { Suspense } from "react";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Icon } from "@/components/ui/icon";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useCartStore } from "@/features/cart/cart-store";
import { useProduct } from "@/features/products/use-products";

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { data: user, isPending: authPending } = useCurrentUser();
  const addItem = useCartStore((state) => state.addItem);
  const cartCount = useCartStore((state) =>
    Object.values(state.items).reduce((sum, count) => sum + count, 0)
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const productQuery = useProduct(id);
  const product = productQuery.data;

  function handleAddToCart() {
    if (!product || authPending) return;
    if (!user) {
      const returnPath = `/products/${encodeURIComponent(id)}?addToCart=1`;
      router.push(`/login?next=${encodeURIComponent(returnPath)}`);
      return;
    }
    for (let count = 0; count < quantity; count += 1) {
      addItem(product._id);
    }
  }

  return (
    <main>
      <SiteHeader
        search=""
        onSearchChange={() => {}}
        cartCount={cartCount}
        menuOpen={false}
        onMenuToggle={() => {}}
      />

      <section className="section">
        <div className="site-container">
          <Link href="/#products" className="text-link">
            <Icon name="arrow" size={16} /> Back to products
          </Link>

          {productQuery.isPending ? (
            <div className="empty-products"><p>Loading product details...</p></div>
          ) : productQuery.isError || !product ? (
            <div className="empty-products" role="alert">
              <h2>Product not found</h2>
              <p>This product may be unavailable or has been removed.</p>
              <Link className="primary-button" href="/">Return to home</Link>
            </div>
          ) : (
            <div className="product-details-layout">
              <div className="product-details-gallery">
                {product.images?.[activeImage] ? (
                  <Image
                    src={product.images[activeImage]}
                    alt={product.name}
                    width={720}
                    height={720}
                    unoptimized
                    priority
                    style={{ width: "100%", height: "auto", objectFit: "cover", borderRadius: "18px" }}
                  />
                ) : null}
                {product.images.length > 1 ? (
                  <div className="product-details-thumbnails">
                    {product.images.map((image, index) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => setActiveImage(index)}
                        aria-label={`Show product image ${index + 1}`}
                        aria-pressed={activeImage === index}
                      >
                        <Image src={image} alt="" width={76} height={76} unoptimized />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="product-details-info">
                <span className="eyebrow">{product.categoryId?.name ?? "GREENBASKET FRESH"}</span>
                <h1>{product.name}</h1>
                <h2>৳{product.price} <small>/ {product.unit}</small></h2>
                {product.compareAtPrice && product.compareAtPrice > product.price ? (
                  <del>৳{product.compareAtPrice}</del>
                ) : null}
                <p>{product.description}</p>
                <p><strong>Store:</strong> {product.storeId?.name ?? "GreenBasket store"}</p>
                <p>
                  <strong>Availability:</strong>{" "}
                  {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
                </p>

                <div className="product-details-quantity">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    aria-label="Decrease quantity"
                  >−</button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                  >+</button>
                </div>

                <button
                  className="primary-button"
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stock < 1 || authPending}
                >
                  <Icon name="cart" size={18} />
                  {product.stock > 0 ? "Add to cart" : "Out of stock"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<main className="container">Loading product...</main>}>
      <ProductDetailsContent />
    </Suspense>
  );
}