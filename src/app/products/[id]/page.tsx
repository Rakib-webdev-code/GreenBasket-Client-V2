"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useProduct } from "@/features/products/use-products";
import { useCartStore } from "@/features/cart/cart-store";
import { WishlistButton } from "@/features/wishlist/wishlist-button";
import { ProductReviews } from "@/features/reviews/product-reviews";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const money = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params.id;
  const { data: user, isPending: authPending } = useCurrentUser();
  const productQuery = useProduct(productId);
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [added, setAdded] = useState(false);


  useEffect(() => {
    if (authPending) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
    }
  }, [authPending, user, router, productId]);

  if (authPending || !user) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-4">
        <p className="animate-pulse text-sm font-medium text-green-800">Checking your account...</p>
      </main>
    );
  }

  const product = productQuery.data;
  const cartCount = Object.values(cartItems).reduce((sum, quantity) => sum + quantity, 0);

  function handleAddToCart() {
    if (!product || !user || user.role !== "customer" || product.stock < 1) return;
    addItem(product._id);
    setAdded(true);
  }

  return (
    <main className="min-h-screen bg-[#fafbf7]">
      <SiteHeader
        search={search}
        onSearchChange={setSearch}
        cartCount={cartCount}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((value) => !value)}
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
        <Link href="/products" className="text-sm font-semibold text-green-800 hover:underline">
          ← Back to Shop
        </Link>

        {productQuery.isPending ? (
          <div className="mt-8 grid animate-pulse gap-8 md:grid-cols-2">
            <div className="aspect-square rounded-3xl bg-gray-200" />
            <div className="space-y-4 py-8">
              <div className="h-5 w-1/3 rounded bg-gray-200" />
              <div className="h-10 w-3/4 rounded bg-gray-200" />
              <div className="h-24 rounded bg-gray-200" />
              <div className="h-12 w-1/2 rounded bg-gray-200" />
            </div>
          </div>
        ) : productQuery.isError || !product ? (
          <div className="mt-8 rounded-3xl border border-red-100 bg-white p-10 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Product unavailable</h1>
            <p className="mt-2 text-gray-600">
              {productQuery.error instanceof Error ? productQuery.error.message : "This product may have been removed or is no longer available."}
            </p>
            <button onClick={() => void productQuery.refetch()} className="mt-5 rounded-xl bg-green-800 px-5 py-3 font-semibold text-white">
              Try again
            </button>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-9 md:grid-cols-2">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-white shadow-sm">
              {product.images?.[0] ? (
                <Image src={product.images[0]} alt={product.name} fill unoptimized priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">No product image</div>
              )}
              {product.compareAtPrice && product.compareAtPrice > product.price ? (
                <span className="absolute left-4 top-4 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white">
                  Save {Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                </span>
              ) : null}
            </div>

            <div className="rounded-3xl border border-[#e7ede5] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                {typeof product.categoryId === "object" ? product.categoryId.name : "Grocery"}
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{product.name}</h1>
              <p className="mt-4 leading-7 text-gray-600">{product.description}</p>

              <div className="mt-7 flex flex-wrap items-end gap-3">
                <span className="text-3xl font-extrabold text-green-900">{money(product.price)}</span>
                {product.compareAtPrice && product.compareAtPrice > product.price ? (
                  <span className="pb-1 text-lg text-gray-400 line-through">{money(product.compareAtPrice)}</span>
                ) : null}
                <span className="pb-1 text-sm text-gray-500">/ {product.unit}</span>
              </div>

              <div className="mt-6 grid gap-3 rounded-2xl bg-[#f7faf5] p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-gray-500">Availability</p>
                  <p className={`mt-1 font-semibold ${product.stock > 0 ? "text-green-800" : "text-red-700"}`}>
                    {product.stock > 0 ? `${product.stock} ${product.unit} available` : "Out of stock"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Store</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {typeof product.storeId === "object" ? product.storeId.name : "GreenBasket partner store"}
                  </p>
                </div>
              </div>

              {user.role === "customer" ? (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stock < 1}
                  className="mt-7 w-full rounded-xl bg-green-800 px-6 py-4 font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {product.stock < 1 ? "Out of stock" : added ? "Added to cart — Add another" : "Add to Cart"}
                </button>
              ) : (
                <p className="mt-7 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  Shopping cart is available to customer accounts.
                </p>
              )}

              <WishlistButton productId={product._id} />

              {added ? (
                <Link href="/cart" className="mt-4 block text-center text-sm font-semibold text-green-800 hover:underline">
                  View cart ({cartCount} items)
                </Link>
              ) : null}
            </div>
          </div>
        )}
        {product ? <ProductReviews productId={product._id} /> : null}
      </section>
      <SiteFooter />
    </main>
  );
}
