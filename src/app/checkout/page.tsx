"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/features/cart/cart-store";
import { apiRequest } from "@/lib/api-client";

interface ApiProduct {
  _id: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
}

interface ProductsResult {
  products: ApiProduct[];
}

interface CreatedOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<CreatedOrder | null>(null);

  useEffect(() => {
    useCartStore.persist.rehydrate();

    let active = true;

    async function load() {
      try {
        const result = await apiRequest<ProductsResult>("products?limit=100");
        if (active) setProducts(result.data.products ?? []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load checkout items.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, []);

  const cartItems = useMemo(
    () => Object.entries(items).map(([productId, quantity]) => ({
      productId,
      quantity,
      product: products.find((item) => item._id === productId)
    })),
    [items, products]
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (cartItems.length === 0 || cartItems.some((item) => !item.product || !item.product.isActive || item.quantity > item.product.stock)) {
      setError("Some cart items are unavailable or exceed current stock. Please review your cart.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest<CreatedOrder>("orders", {
        method: "POST",
        body: JSON.stringify({
          items: cartItems.map(({ productId, quantity }) => ({ productId, quantity })),
          deliveryAddress: { customerName, contactNumber, address }
        })
      });

      setSuccess(result.data);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <main className="mx-auto max-w-3xl px-4 py-16">Loading checkout...</main>;
  }

  if (success) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">✓</div>
        <h1 className="mt-6 text-3xl font-bold">Order placed successfully!</h1>
        <p className="mt-3 text-gray-600">Your Cash on Delivery order has been received.</p>
        <div className="mt-6 rounded-2xl border p-5 text-left">
          <p className="text-sm text-gray-500">Order number</p>
          <p className="mt-1 font-bold">{success.orderNumber}</p>
          <p className="mt-4 text-sm text-gray-500">Order total</p>
          <p className="mt-1 text-xl font-bold">৳{success.totalAmount}</p>
        </div>
        <Link href="/customer" className="mt-7 inline-flex rounded-xl bg-green-700 px-6 py-3 font-semibold text-white">
          Go to Customer Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-green-700">GreenBasket</p>
      <h1 className="mt-2 text-3xl font-bold">Checkout</h1>
      <p className="mt-2 text-gray-500">Enter your delivery information to place your order.</p>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}

      {cartItems.length === 0 ? (
        <section className="mt-8 rounded-2xl border p-8 text-center">
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <Link href="/shop" className="mt-5 inline-block text-green-700 hover:underline">Browse products</Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_280px]">
          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border p-6">
            <h2 className="text-xl font-bold">Delivery Details</h2>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Full name</span>
              <input required minLength={2} value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-600" placeholder="Your full name" />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Contact number</span>
              <input required value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-600" placeholder="01XXXXXXXXX" />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Full delivery address</span>
              <textarea required minLength={8} rows={4} value={address} onChange={(event) => setAddress(event.target.value)} className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-600" placeholder="House, road, area, district" />
            </label>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="font-semibold text-green-900">Payment method: Cash on Delivery</p>
              <p className="mt-1 text-sm text-green-800">Pay when your groceries arrive. Online payment will be added with SSLCommerz integration.</p>
            </div>

            <button disabled={submitting} type="submit" className="w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Placing order..." : "Place COD Order"}
            </button>
          </form>

          <aside className="h-fit rounded-2xl border p-5">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="mt-4 space-y-3">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between gap-3 text-sm">
                  <span>{item.product?.name ?? "Unavailable product"} × {item.quantity}</span>
                  <span className="shrink-0 font-medium">৳{((item.product?.price ?? 0) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="my-4 border-t" />
            <div className="flex justify-between font-bold">
              <span>Subtotal</span><span>৳{subtotal.toFixed(2)}</span>
            </div>
            <p className="mt-3 text-xs text-gray-500">Final amount is calculated and verified by the server.</p>
            <Link href="/cart" className="mt-5 inline-block text-sm text-green-700 hover:underline">Back to cart</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
