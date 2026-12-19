"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { useCartStore } from "@/features/cart/cart-store";

type PaymentStatus = "success" | "review" | "failed" | "cancelled";

const allowedStatuses: PaymentStatus[] = [
  "success",
  "review",
  "failed",
  "cancelled",
];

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
  const rawStatus = params.get("status");
  const status: PaymentStatus = allowedStatuses.includes(
    rawStatus as PaymentStatus,
  )
    ? (rawStatus as PaymentStatus)
    : "failed";

  const orderId = params.get("order") || "";

  useEffect(() => {
    if (status !== "success") return;

    const clearAfterHydration = () => {
      useCartStore.getState().clearCart();
    };

    if (useCartStore.persist.hasHydrated()) {
      clearAfterHydration();
      return;
    }

    const unsubscribe = useCartStore.persist.onFinishHydration(
      clearAfterHydration,
    );

    useCartStore.persist.rehydrate();
    return unsubscribe;
  }, [status]);

  const details: Record<
    PaymentStatus,
    { title: string; message: string }
  > = {
    success: {
      title: "Payment Successful",
      message: "Your online payment has been received successfully.",
    },
    review: {
      title: "Payment Under Review",
      message:
        "Your payment is being verified. Please wait before trying again.",
    },
    failed: {
      title: "Payment Failed",
      message:
        "We could not confirm your payment. Please check your order status.",
    },
    cancelled: {
      title: "Payment Cancelled",
      message: "The payment process was cancelled.",
    },
  };

  const result = details[status];
  const successful = status === "success";

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div
          className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
            successful
              ? "bg-green-100 text-green-700"
              : status === "review"
                ? "bg-amber-100 text-amber-700"
                : "bg-red-100 text-red-700"
          }`}
        >
          {successful ? "&#10003;" : status === "review" ? "..." : "!"}
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          {result.title}
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          {result.message}
        </p>

        {orderId && (
          <div className="mt-6 rounded-lg bg-gray-50 p-3 text-left">
            <p className="text-xs text-gray-500">Order reference</p>
            <p className="mt-1 break-all text-sm font-semibold text-gray-800">
              {orderId}
            </p>
          </div>
        )}

        <Link
          href="/customer"
          className="mt-7 inline-flex rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          Go to Customer Dashboard
        </Link>
      </section>
    </main>
  );
}