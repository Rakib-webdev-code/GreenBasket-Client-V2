"use client";

import { WishlistButton } from "@/features/wishlist/wishlist-button";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Icon } from "@/components/ui/icon";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useCartStore } from "@/features/cart/cart-store";
import { useCategories, useProducts } from "@/features/products/use-products";

const taka = (amount: number) =>
  `\u09F3${Number(amount || 0).toLocaleString("en-BD")}`;

export default function ProductsPage() {
  const router = useRouter();
  const { data: user, isPending: authPending } = useCurrentUser();
  const cart = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [menuOpen, setMenuOpen] = useState(false);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts(search, page, categoryId, sort, 12);
  const products = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;
  const categories = categoriesQuery.data ?? [];
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);


  function handleAddToCart(productId: string) {
    if (authPending) return;

    if (!user) {
      const returnPath = `/products/${encodeURIComponent(productId)}?addToCart=1`;
      router.push(`/login?next=${encodeURIComponent(returnPath)}`);
      return;
    }

    addItem(productId);
  }

  return (
    <main className="min-h-screen bg-[#f8faf6]">
      <SiteHeader
        search={search}
        onSearchChange={(value) => { setSearch(value); setPage(1); }}
        cartCount={cartCount}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((value) => !value)}
      />

      <section className="section">
        <div className="site-container">
          <div className="mb-8">
            <Link href="/" className="text-link">
              <Icon name="arrow" size={16} /> Home
            </Link>
            <span className="eyebrow mt-6 block">FRESH FROM OUR STORES</span>
            <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              All <span className="text-green-700">Products</span>
            </h1>
            <p className="mt-3 max-w-2xl text-gray-600">
              Explore fresh vegetables, seasonal fruits and everyday grocery
              essentials from GreenBasket.
            </p>
          </div>

          <div className="mb-8 grid gap-4 md:grid-cols-[1fr_auto]">
            <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
              <Icon name="search" size={19} />
              <input
                className="w-full bg-transparent text-sm outline-none"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search products by name..."
                aria-label="Search products"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="text-sm text-gray-500"
                >
                  Clear
                </button>
              ) : null}
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-gray-500">
                {pagination ? `${pagination.total} products found` : "Loading catalogue"}
              </span>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                Sort by
                <select
                  value={sort}
                  onChange={(event) => { setSort(event.target.value); setPage(1); }}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-green-700"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategoryId("");
                setPage(1);
              }}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                !categoryId
                  ? "border-green-700 bg-green-700 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-green-600"
              }`}
            >
              All categories
            </button>

            {categories.map((category) => (
              <button
                type="button"
                key={category._id}
                onClick={() => {
                  setCategoryId(category._id);
                  setPage(1);
                }}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  categoryId === category._id
                    ? "border-green-700 bg-green-700 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-green-600"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {categoriesQuery.isError ? (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
              Categories could not be loaded: {categoriesQuery.error.message}
            </div>
          ) : null}

          {productsQuery.isPending ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-2xl bg-white p-3 shadow-sm">
                  <div className="aspect-square rounded-xl bg-gray-200" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-gray-200" />
                  <div className="mt-3 h-4 w-1/2 rounded bg-gray-200" />
                </div>
              ))}
            </div>
          ) : productsQuery.isError ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center" role="alert">
              <h2 className="text-xl font-semibold text-gray-900">
                Products could not be loaded
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {productsQuery.error.message}
              </p>
              <button
                type="button"
                onClick={() => void productsQuery.refetch()}
                className="primary-button mt-5"
              >
                Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900">
                No products found
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                Try another category or search term.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryId("");
                  setPage(1);
                }}
                className="primary-button mt-5"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <article
                    key={product._id}
                    className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <Link
                      href={`/products/${encodeURIComponent(product._id)}`}
                      className="relative block aspect-square overflow-hidden bg-gray-50"
                      aria-label={`View ${product.name} details`}
                    >
                      {product.images?.[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover transition duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-gray-400">
                          Image unavailable
                        </div>
                      )}
                      {product.isFeatured ? (
                        <span className="absolute left-3 top-3 rounded-full bg-green-700 px-3 py-1 text-xs font-semibold text-white">
                          Featured
                        </span>
                      ) : null}
                    </Link>
                    <WishlistButton productId={product._id} variant="icon" />

                    <div className="p-3 md:p-4">
                      <p className="text-xs font-medium text-green-700">
                        {product.categoryId?.name ?? "Grocery"}
                      </p>
                      <Link href={`/products/${encodeURIComponent(product._id)}`}>
                        <h2 className="mt-1 line-clamp-2 min-h-10 font-semibold text-gray-900 hover:text-green-700">
                          {product.name}
                        </h2>
                      </Link>
                      <p className="mt-2 text-lg font-bold text-gray-900">
                        {taka(product.price)}
                        <span className="ml-1 text-xs font-normal text-gray-500">
                          / {product.unit}
                        </span>
                      </p>
                      {product.compareAtPrice && product.compareAtPrice > product.price ? (
                        <p className="text-xs text-gray-400 line-through">
                          {taka(product.compareAtPrice)}
                        </p>
                      ) : null}
                      <p className={`mt-2 text-xs ${product.stock > 0 ? "text-green-700" : "text-red-600"}`}>
                        {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        <Link
                          href={`/products/${encodeURIComponent(product._id)}`}
                          className="rounded-lg border border-green-700 px-3 py-2 text-center text-sm font-semibold text-green-700 hover:bg-green-50"
                        >
                          View details
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product._id)}
                          disabled={product.stock < 1 || authPending}
                          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Icon name="cart" size={16} />
                          Add to cart
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {pagination && pagination.totalPages > 1 ? (
                <nav className="mt-10 flex flex-wrap items-center justify-center gap-3" aria-label="Product pages">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((value) => Math.max(1, value - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      setPage((value) => Math.min(pagination.totalPages, value + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}