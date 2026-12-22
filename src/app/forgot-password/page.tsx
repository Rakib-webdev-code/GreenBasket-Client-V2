"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";
import { SiteFooter } from "@/components/layout/site-footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const response = await apiRequest<null>("auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(response.message || "If an eligible account exists, a reset email has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not request a password reset.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f4] px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#e7ede5] bg-white p-7 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-bold text-green-800">GreenBasket</Link>
        <h1 className="mt-7 text-3xl font-extrabold text-gray-900">Forgot password?</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">Enter your account email. If the account is eligible, we will send a secure reset link that expires in 30 minutes.</p>
        {error ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {message ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p> : null}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-gray-700">
            Email address
            <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700" placeholder="you@example.com" />
          </label>
          <button disabled={submitting} className="w-full rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-60">
            {submitting ? "Sending reset link..." : "Send reset link"}
          </button>
        </form>
        <Link href="/login" className="mt-6 block text-center text-sm font-semibold text-green-800 hover:underline">Back to login</Link>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
