"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";
import { SiteFooter } from "@/components/layout/site-footer";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);


  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      setError("Use at least 6 characters, including uppercase and lowercase letters.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await apiRequest<null>("auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      setMessage(response.message || "Password updated. Please sign in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset your password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f4] px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#e7ede5] bg-white p-7 shadow-sm sm:p-9">
        <Link href="/" className="text-sm font-bold text-green-800">GreenBasket</Link>
        <h1 className="mt-7 text-3xl font-extrabold text-gray-900">Set a new password</h1>
        <p className="mt-3 text-sm text-gray-600">Choose a strong password for your account.</p>
        {!token ? <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Reset token is missing. Please request a new reset link.</p> : null}
        {error ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {message ? <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p> : null}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-gray-700">
            New password
            <input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700" autoComplete="new-password" />
          </label>
          <label className="block text-sm font-semibold text-gray-700">
            Confirm new password
            <input type="password" required minLength={6} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700" autoComplete="new-password" />
          </label>
          <button disabled={submitting || !token || !!message} className="w-full rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-60">
            {submitting ? "Updating password..." : "Update password"}
          </button>
        </form>
        <Link href="/login" className="mt-6 block text-center text-sm font-semibold text-green-800 hover:underline">Go to login</Link>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
