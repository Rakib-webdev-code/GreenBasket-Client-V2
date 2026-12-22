import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fafbf7] px-4 py-16">
      <section className="w-full max-w-xl rounded-3xl border border-[#e7ede5] bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">Error 404</p>
        <h1 className="mt-4 text-4xl font-extrabold text-gray-900">Page not found</h1>
        <p className="mt-3 text-gray-600">The page you are looking for may have moved or is no longer available.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900">Back to Home</Link>
          <Link href="/products" className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-800 hover:bg-gray-50">Browse Shop</Link>
        </div>
      </section>
    </main>
  );
}
