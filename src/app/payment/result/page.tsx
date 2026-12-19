"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type PaymentStatus = "success" | "review" | "failed" | "cancelled";

export default function PaymentResultPage() {
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("status");
    const order = params.get("order") || "";

    const allowed: PaymentStatus[] = ["success", "review", "failed", "cancelled"];
    setStatus(allowed.includes(value as PaymentStatus) ? value as PaymentStatus : "failed");
    setOrderId(order);
  }, []);

  if (!status) {
    return <main className="mx-auto max-w-xl px-4 py-20 text-center">Checking payment result...</main>;
  }

  const content = {
    success: {
      title: "Payment successful",
      description: "Your payment was validated by the server. You can check your order in the customer dashboard.",
      style: "bg-green-50 text-green-800",
    },
    review: {
      title: "Payment under review",
      description: "Your transaction needs additional verification. Please contact support before making another payment.",
      style: "bg-amber-50 text-amber-800",
    },
    failed: {
      title: "Payment failed",
      description: "We could not confirm this payment. Check your order status before trying again.",
      style: "bg-red-50 text-red-800",
    },
    cancelled: {
      title: "Payment cancelled",
      description: "The payment process was cancelled. Your order may still be pending.",
      style: "bg-gray-100 text-gray-800",
    },
  }[status];

  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className={`rounded-2xl p-8 ${content.style}`}>
        <h1 className="text-3xl font-bold">{content.title}</h1>
        <p className="mt-4 leading-7">{content.description}</p>
        {orderId && (
          <p className="mt-4 break-all text-sm">
            Order reference: {orderId}
          </p>
        )}
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/customer" className="rounded-xl bg-green-700 px-5 py-3 font-semibold text-white">
          Customer Dashboard
        </Link>
        <Link href="/shop" className="rounded-xl border px-5 py-3 font-semibold">
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
