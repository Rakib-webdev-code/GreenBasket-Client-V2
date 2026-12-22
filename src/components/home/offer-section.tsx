import Image from "next/image";
import Link from "next/link";
import type { Product } from "./home-data";

export function OfferSection({ offers }: { offers: Product[] }) {
  return (
    <section className="section bg-[#fffdf7]" id="offers">
      <div className="site-container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LIMITED-TIME SAVINGS</span>
            <h2>Special <span>offers</span></h2>
            <p>Real discounts on available products from our partner stores.</p>
          </div>
          <Link href="/products" className="text-link">Shop all deals <span aria-hidden="true">→</span></Link>
        </div>

        {offers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dce6d7] bg-white px-6 py-12 text-center">
            <h3 className="text-lg font-bold text-gray-900">No active offers right now</h3>
            <p className="mt-2 text-sm text-gray-500">Check back soon for fresh grocery deals.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.slice(0, 8).map((product) => {
              const discount = Math.round((1 - product.price / product.oldPrice) * 100);
              return (
                <article key={product.id} className="overflow-hidden rounded-2xl border border-[#e8eee5] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <Link href={`/products/${encodeURIComponent(String(product.id))}`} className="relative block aspect-[4/3] bg-gray-100">
                    {product.image ? (
                      <Image src={product.image} alt={product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
                    ) : <div className="flex h-full items-center justify-center text-sm text-gray-400">Image unavailable</div>}
                    <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">{discount}% OFF</span>
                  </Link>
                  <div className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-green-700">{product.category}</p>
                    <h3 className="mt-1 font-bold text-gray-900">{product.name}</h3>
                    <p className="mt-1 text-xs text-gray-500">{product.storeName}</p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <strong className="text-lg text-green-900">৳{product.price.toFixed(2)}</strong>
                      <del className="text-sm text-gray-400">৳{product.oldPrice.toFixed(2)}</del>
                      <span className="text-xs text-gray-500">/ {product.unit}</span>
                    </div>
                    <Link href={`/products/${encodeURIComponent(String(product.id))}`} className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-green-800 px-4 py-3 text-sm font-semibold text-white hover:bg-green-900">
                      Shop this offer
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
