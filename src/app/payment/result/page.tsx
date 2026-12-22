"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { useCartStore } from "@/features/cart/cart-store";

type PaymentHint = "success" | "review" | "failed" | "cancelled";

interface PaymentStatusResponse {
  order: {
    _id: string;
    orderNumber: string;
    paymentMethod: string;
    paymentStatus: "pending" | "paid" | "failed" | "refunded";
    transactionId?: string;
    orderStatus: string;
    totalAmount: number;
  };
}

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getSnapshot() {
  return window.location.search;
}

function getServerSnapshot() {
  return "";
}

export default function PaymentResultPage() {
  const search = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const params = new URLSearchParams(search);
  const rawHint = params.get("status");
  const allowedHints: PaymentHint[] = [
    "success",
    "review",
    "failed",
    "cancelled",
  ];
  const hint: PaymentHint = allowedHints.includes(rawHint as PaymentHint)
    ? (rawHint as PaymentHint)
    : "review";

  const orderId = params.get("order") || "";
  const validOrderId = /^[a-f\d]{24}$/i.test(orderId);

  const paymentQuery = useQuery({
    queryKey: ["payment-result", orderId],
    queryFn: async () => {
      const response = await apiRequest<PaymentStatusResponse>(
        `orders/${encodeURIComponent(orderId)}/payment-status`,
      );
      return response.data.order;
    },
    enabled: validOrderId,
    retry: false,
    refetchInterval: (query) =>
      query.state.data?.paymentStatus === "pending" ? 3000 : false,
  });

  const verifiedPaid =
    paymentQuery.data?.paymentStatus === "paid" &&
    paymentQuery.data?._id === orderId;

  useEffect(() => {
    if (!verifiedPaid) return;

    window.sessionStorage.removeItem("greenbasket-pending-order");

    if (useCartStore.persist.hasHydrated()) {
      useCartStore.getState().clearCart();
      return;
    }

    let active = true;
    const unsubscribe = useCartStore.persist.onFinishHydration(() => {
      if (active) {
        useCartStore.getState().clearCart();
      }
    });

    void Promise.resolve(useCartStore.persist.rehydrate()).then(() => {
      if (active && useCartStore.persist.hasHydrated()) {
        useCartStore.getState().clearCart();
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [verifiedPaid]);

  let title = "Payment status unavailable";
  let message =
    "We could not verify this payment. Check your order history before trying again.";
  let tone = "bg-red-100 text-red-700";
  let symbol = "!";

  if (!validOrderId) {
    title = "Invalid order reference";
    message = "A valid order reference was not provided. Your cart has not been cleared.";
  } else if (paymentQuery.isLoading) {
    title = "Verifying your payment";
    message = "Please wait while we securely check your order with GreenBasket.";
    tone = "bg-amber-100 text-amber-700";
    symbol = "...";
  } else if (paymentQuery.isError) {
    title = "Payment verification unavailable";
    message = "We could not retrieve the verified order status. Your cart has been kept safe.";
  } else if (verifiedPaid) {
    title = "Payment successful";
    message = "Your payment has been verified by GreenBasket. Your order is confirmed.";
    tone = "bg-green-100 text-green-700";
    symbol = "OK";
  } else if (paymentQuery.data?.paymentStatus === "pending") {
    title = hint === "cancelled" ? "Payment cancelled or pending" : "Payment under review";
    message =
      "The payment is not confirmed yet. Please wait for verification. Your cart has not been cleared.";
    tone = "bg-amber-100 text-amber-700";
    symbol = "...";
  } else if (paymentQuery.data?.paymentStatus === "failed") {
    title = "Payment failed";
    message = "The payment provider did not confirm this payment. Your cart has been kept.";
  } else if (paymentQuery.data?.paymentStatus === "refunded") {
    title = "Payment refunded";
    message = "This payment has been refunded. Please review your order history.";
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#fafbf7] px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold ${tone}`}>
          {symbol}
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-green-700">
          GreenBasket payment
        </p>
        <h1 className="mt-3 text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">{message}</p>

        {paymentQuery.data && (
          <div className="mt-6 space-y-2 rounded-xl bg-gray-50 p-4 text-left">
            <div>
              <p className="text-xs text-gray-500">Order number</p>
              <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                {paymentQuery.data.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Verified payment status</p>
              <p className="mt-1 text-sm font-semibold capitalize text-gray-800">
                {paymentQuery.data.paymentStatus}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Order total</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                ৳{Number(paymentQuery.data.totalAmount).toLocaleString("en-BD")}
              </p>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/customer"
            className="inline-flex justify-center rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            Customer Dashboard
          </Link>
          <Link
            href="/products"
            className="inline-flex justify-center rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Continue shopping
          </Link>
        </div>
      </section>
    </main>
  );
}