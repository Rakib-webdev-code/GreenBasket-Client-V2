"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("GreenBasket application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fafbf7] px-4 py-16">
      <section className="w-full max-w-xl rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-700">Something went wrong</p>
        <h1 className="mt-4 text-3xl font-extrabold text-gray-900">We could not load this page</h1>
        <p className="mt-3 text-gray-600">Please try again. Your account and order data remain protected.</p>
        {error.digest ? <p className="mt-2 text-xs text-gray-400">Reference: {error.digest}</p> : null}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => reset()} className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900">Try again</button>
          <Link href="/" className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-800 hover:bg-gray-50">Back to Home</Link>
        </div>
      </section>
    </main>
  );
}
