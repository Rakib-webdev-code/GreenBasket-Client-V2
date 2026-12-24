"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useCartStore } from "@/features/cart/cart-store";
import { useWishlist } from "@/features/wishlist/use-wishlist";

export default function WishlistPage() {
  const router = useRouter();
  const { data: user, isPending } = useCurrentUser();
  const { query, toggle } = useWishlist();
  const addItem = useCartStore((state) => state.addItem);
  const cart = useCartStore((state) => state.items);

  useEffect(() => {
    if (!isPending && !user) router.replace("/login?next=/wishlist");
  }, [isPending, user, router]);

  if (isPending || !user) return <main className="p-8">Loading...</main>;
  if (user.role !== "customer") return <main className="p-8">The wishlist is for customer accounts.</main>;

  const products = query.data ?? [];

  return (
    <main className="w-full px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-bold text-[#173b29]">My Wishlist</h1>
      <p className="mt-2 text-sm text-gray-500">Your saved grocery products.</p>
      {query.isError && <p role="alert" className="mt-4 text-red-700">{query.error.message}</p>}
      {query.isPending && <p className="mt-6 animate-pulse text-gray-500">Loading wishlist...</p>}
      {query.isSuccess && products.length === 0 && (
        <p className="mt-6 text-gray-600">Your wishlist is empty. <Link href="/products" className="font-semibold text-green-700 underline">Browse products</Link></p>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <article key={product._id} className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <Link href={`/products/${product._id}`} className="relative block aspect-square overflow-hidden rounded-xl bg-gray-50">
              {product.images?.[0] && <Image src={product.images[0]} alt={product.name} fill unoptimized className="object-cover" />}
            </Link>
            <h2 className="mt-3 font-semibold">{product.name}</h2>
            <p className="font-bold">৳{product.price} <span className="text-xs font-normal text-gray-500">/ {product.unit}</span></p>
            <p className="text-xs text-gray-500">{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</p>
            <div className="mt-auto space-y-2 pt-3">
              <button type="button" disabled={(cart[product._id] ?? 0) >= product.stock} onClick={() => addItem(product._id)} className="w-full rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {cart[product._id] ? `Add to cart (${cart[product._id]} in cart)` : "Add to cart"}
              </button>
              <button type="button" disabled={toggle.isPending} onClick={() => toggle.mutate({ id: product._id, saved: true })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700">Remove</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
