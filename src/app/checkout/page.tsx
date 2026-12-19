"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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

interface PaymentSession {
  gatewayUrl: string;
  transactionId: string;
  orderNumber: string;
}

type PaymentMethod = "cod" | "sslcommerz";

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<CreatedOrder | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

  useEffect(() => {
    useCartStore.persist.rehydrate();

    let active = true;

    async function load() {
      try {
        const result = await apiRequest<ProductsResult>("products?limit=100");
        if (active) setProducts(result.data.products ?? []);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load checkout items.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const cartItems = useMemo(
    () =>
      Object.entries(items).map(([productId, quantity]) => ({
        productId,
        quantity,
        product: products.find((item) => item._id === productId),
      })),
    [items, products],
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (submitting) return;

    if (!createdOrder && (
      cartItems.length === 0 ||
      cartItems.some(
        (item) =>
          !item.product ||
          !item.product.isActive ||
          item.quantity > item.product.stock,
      )
    )) {
      setError("Some cart items are unavailable or exceed current stock. Please review your cart.");
      return;
    }

    setSubmitting(true);

    try {
      let order = createdOrder;

      // Create the order only once. A failed gateway initiation can be retried.
      if (!order) {
        const result = await apiRequest<CreatedOrder>("orders", {
          method: "POST",
          body: JSON.stringify({
            items: cartItems.map(({ productId, quantity }) => ({
              productId,
              quantity,
            })),
            deliveryAddress: { customerName, contactNumber, address },
          }),
        });

        order = result.data;
        setCreatedOrder(order);
      }

      if (paymentMethod === "cod") {
        setSuccess(order);
        clearCart();
        return;
      }

      const payment = await apiRequest<PaymentSession>(
        "payments/sslcommerz/initiate",
        {
          method: "POST",
          body: JSON.stringify({ orderId: order._id }),
        },
      );

      if (!payment.data?.gatewayUrl) {
        throw new Error("Payment gateway URL was not returned by the server.");
      }

      clearCart();
      window.location.assign(payment.data.gatewayUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not process your order. Please try again.",
      );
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
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
          &#10003;
        </div>
        <h1 className="mt-6 text-3xl font-bold">Order placed successfully!</h1>
        <p className="mt-3 text-gray-600">
          Your Cash on Delivery order has been received.
        </p>
        <div className="mt-6 rounded-2xl border p-5 text-left">
          <p className="text-sm text-gray-500">Order number</p>
          <p className="mt-1 font-bold">{success.orderNumber}</p>
          <p className="mt-4 text-sm text-gray-500">Order total</p>
          <p className="mt-1 text-xl font-bold">
            BDT {success.totalAmount.toFixed(2)}
          </p>
        </div>
        <Link
          href="/customer"
          className="mt-7 inline-flex rounded-xl bg-green-700 px-6 py-3 font-semibold text-white"
        >
          Go to Customer Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
        GreenBasket
      </p>
      <h1 className="mt-2 text-3xl font-bold">Checkout</h1>
      <p className="mt-2 text-gray-500">
        Enter your delivery information and choose a payment method.
      </p>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {cartItems.length === 0 && !createdOrder ? (
        <section className="mt-8 rounded-2xl border p-8 text-center">
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <Link href="/shop" className="mt-5 inline-block text-green-700 hover:underline">
            Browse products
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_280px]">
          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border p-6">
            <h2 className="text-xl font-bold">Delivery Details</h2>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Full name</span>
              <input
                required
                minLength={2}
                disabled={!!createdOrder}
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-600 disabled:bg-gray-100"
                placeholder="Your full name"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Contact number</span>
              <input
                required
                disabled={!!createdOrder}
                value={contactNumber}
                onChange={(event) => setContactNumber(event.target.value)}
                className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-600 disabled:bg-gray-100"
                placeholder="01XXXXXXXXX"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Full delivery address</span>
              <textarea
                required
                minLength={8}
                rows={4}
                disabled={!!createdOrder}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className="w-full rounded-xl border px-4 py-3 outline-none focus:border-green-600 disabled:bg-gray-100"
                placeholder="House, road, area, district"
              />
            </label>

            <fieldset disabled={!!createdOrder} className="space-y-3">
              <legend className="mb-3 font-semibold">Choose payment method</legend>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-green-700"
                />
                <span>
                  <span className="block font-semibold">Cash on Delivery</span>
                  <span className="mt-1 block text-sm text-gray-500">
                    Pay when your groceries arrive.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="sslcommerz"
                  checked={paymentMethod === "sslcommerz"}
                  onChange={() => setPaymentMethod("sslcommerz")}
                  className="mt-1 accent-green-700"
                />
                <span>
                  <span className="block font-semibold">Online Payment</span>
                  <span className="mt-1 block text-sm text-gray-500">
                    Pay securely through SSLCommerz.
                  </span>
                </span>
              </label>
            </fieldset>

            {createdOrder && (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Order {createdOrder.orderNumber} has been created. Retry payment
                without creating another order.
              </p>
            )}

            <button
              disabled={submitting}
              type="submit"
              className="w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? paymentMethod === "sslcommerz"
                  ? "Connecting to payment gateway..."
                  : "Placing order..."
                : createdOrder
                  ? "Retry Online Payment"
                  : paymentMethod === "sslcommerz"
                    ? "Continue to Online Payment"
                    : "Place COD Order"}
            </button>
          </form>

          <aside className="h-fit rounded-2xl border p-5">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="mt-4 space-y-3">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between gap-3 text-sm">
                  <span>
                    {item.product?.name ?? "Unavailable product"} x {item.quantity}
                  </span>
                  <span className="shrink-0 font-medium">
                    BDT {((item.product?.price ?? 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              {createdOrder && (
                <p className="text-sm text-gray-500">
                  Order number: {createdOrder.orderNumber}
                </p>
              )}
            </div>
            <div className="my-4 border-t" />
            <div className="flex justify-between font-bold">
              <span>Subtotal</span>
              <span>BDT {subtotal.toFixed(2)}</span>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Final amount is calculated and verified by the server.
            </p>
            <Link href="/cart" className="mt-5 inline-block text-sm text-green-700 hover:underline">
              Back to cart
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
