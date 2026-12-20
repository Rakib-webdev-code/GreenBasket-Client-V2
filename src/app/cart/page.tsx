"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/features/cart/cart-store";
import { apiRequest } from "@/lib/api-client";

interface ApiProduct {
  _id: string;
  name: string;
  price: number;
  images: string[];
  unit: string;
  stock: number;
  isActive: boolean;
}

interface ProductsResult {
  products: ApiProduct[];
}

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    useCartStore.persist.rehydrate();

    let active = true;

    async function loadProducts() {
      try {
        const result = await apiRequest<ProductsResult>("products?limit=100");
        if (active) setProducts(result.data.products ?? []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProducts();
    return () => { active = false; };
  }, []);

  const cartItems = useMemo(
    () => Object.entries(items).map(([id, quantity]) => {
      const product = products.find((item) => item._id === id);
      return product ? { product, quantity } : null;
    }).filter((item): item is { product: ApiProduct; quantity: number } => item !== null),
    [items, products]
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return <main className="mx-auto max-w-5xl px-4 py-16">Loading your cart...</main>;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-700">GreenBasket</p>
        <h1 className="mt-2 text-3xl font-bold">Shopping Cart</h1>
        <p className="mt-2 text-gray-500">Review your grocery items before checkout.</p>
      </div>

      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      )}

      {cartItems.length === 0 ? (
        <section className="rounded-2xl border border-dashed p-10 text-center">
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-gray-500">Browse fresh groceries and add items to your cart.</p>
          <Link href="/products" className="mt-6 inline-flex rounded-xl bg-green-700 px-6 py-3 font-semibold text-white">
            Continue Shopping
          </Link>
        </section>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <section className="space-y-4">
            {cartItems.map(({ product, quantity }) => (
              <article key={product._id} className="flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
                {product.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.images[0]} alt={product.name} className="h-24 w-24 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-green-50 text-3xl">ðŸ¥¬</div>
                )}

                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{product.name}</h2>
                  <p className="mt-1 text-sm text-gray-500">à§³{product.price} / {product.unit}</p>
                  {!product.isActive || product.stock < 1 ? (
                    <p className="mt-1 text-sm text-red-600">Currently unavailable</p>
                  ) : null}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label={`Decrease ${product.name} quantity`}
                    onClick={() => setQuantity(product._id, quantity - 1)}
                    className="h-9 w-9 rounded-lg border font-semibold"
                  >âˆ’</button>
                  <span className="min-w-5 text-center font-semibold">{quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${product.name} quantity`}
                    disabled={!product.isActive || quantity >= product.stock}
                    onClick={() => setQuantity(product._id, quantity + 1)}
                    className="h-9 w-9 rounded-lg border font-semibold disabled:opacity-40"
                  >+</button>
                </div>

                <div className="text-right">
                  <p className="font-bold">à§³{(product.price * quantity).toFixed(2)}</p>
                  <button
                    type="button"
                    onClick={() => removeItem(product._id)}
                    className="mt-2 text-sm text-red-600 hover:underline"
                  >Remove</button>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-2xl border p-6">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="mt-5 flex justify-between text-gray-600">
              <span>Subtotal</span><span>à§³{subtotal.toFixed(2)}</span>
            </div>
            <div className="mt-3 flex justify-between text-gray-600">
              <span>Delivery fee</span><span>Calculated at checkout</span>
            </div>
            <div className="my-5 border-t" />
            <div className="flex justify-between text-lg font-bold">
              <span>Subtotal</span><span>à§³{subtotal.toFixed(2)}</span>
            </div>
            <Link href="/checkout" className="mt-6 block rounded-xl bg-green-700 px-5 py-3 text-center font-semibold text-white hover:bg-green-800">
              Proceed to Checkout
            </Link>
            <Link href="/products" className="mt-4 block text-center text-sm text-green-700 hover:underline">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
