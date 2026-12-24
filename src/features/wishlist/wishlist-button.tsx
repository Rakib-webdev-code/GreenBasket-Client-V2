"use client";

import { useEffect, useState } from "react";
import { useWishlist } from "./use-wishlist";

export function WishlistButton({ productId, variant = "full" }: { productId: string; variant?: "full" | "icon" }) {
  const { isCustomer, query, toggle } = useWishlist();
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!isCustomer) return null;
  const saved = Boolean(query.data?.some((product) => product._id === productId));
  const label = saved ? "Remove from wishlist" : "Add to wishlist";

  function handleClick() {
    toggle.mutate(
      { id: productId, saved },
      {
        onSuccess: () => setToast(saved ? "Removed from wishlist" : "Added to wishlist ❤"),
        onError: (error) => setToast(error.message),
      },
    );
  }

  return (
    <>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={variant === "icon" ? label : undefined}
        title={label}
        disabled={toggle.isPending || query.isPending}
        onClick={handleClick}
        className={
          variant === "icon"
            ? `absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-xl leading-none shadow-md transition hover:scale-110 disabled:opacity-60 ${saved ? "text-red-500" : "text-gray-500"}`
            : "mt-2 w-full rounded-lg border border-green-700 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
        }
      >
        {variant === "icon" ? (saved ? "♥" : "♡") : saved ? "♥ Saved to wishlist" : "♡ Add to wishlist"}
      </button>
      {toast && (
        <span role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#173b29] px-5 py-3 text-sm font-semibold text-white shadow-lg">
          {toast}
        </span>
      )}
    </>
  );
}
