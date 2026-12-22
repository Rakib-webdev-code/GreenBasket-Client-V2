"use client";

import { useState } from "react";
import { useCartStore } from "@/features/cart/cart-store";
import { SiteHeader } from "./site-header";

// The home page navbar, reused on the signed-in pages.
export function AppNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const cartCount = Object.values(items).reduce((sum, count) => sum + count, 0);

  return (
    <div className="contents [&_.header-search]:hidden">
      <SiteHeader
        search=""
        onSearchChange={() => {}}
        cartCount={cartCount}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((value) => !value)}
      />
    </div>
  );
}
