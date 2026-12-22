"use client";

import Image from "next/image";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { useCartStore } from "@/features/cart/cart-store";
import { Icon } from "../ui/icon";
import { useCurrentUser, AUTH_QUERY_KEY } from "@/features/auth/use-current-user";

interface SiteHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  menuOpen: boolean;
  onMenuToggle: () => void;
}

export function SiteHeader({
  search,
  onSearchChange,
  cartCount,
  menuOpen,
  onMenuToggle,
}: SiteHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { data: user, isPending } = useCurrentUser();
  const [accountOpen, setAccountOpen] = useState(false);

  const logoutMutation = useMutation({
    mutationFn: () =>
      apiRequest<null>("auth/logout", {
        method: "POST",
      }),
    onSettled: () => {
      useCartStore.getState().switchAccount(null);
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      setAccountOpen(false);
      router.replace("/");
      router.refresh();
    },
  });

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <>
      <div className="announcement">
        <div className="site-container announcement-inner">
          <span>Fresh groceries, delivered with love.</span>
          <span className="announcement-right">
            <span>Free delivery on orders over BDT 1,500</span>
            <span className="announcement-divider">|</span>
            <span>Need help? +880 1700-000000</span>
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="site-container header-inner">
          <Link href="/" className="brand" aria-label="GreenBasket home">
            <span className="brand-mark"><Icon name="leaf" size={25} /></span>
            <span className="brand-name">green<span>basket</span><small>FRESHNESS EVERY DAY</small></span>
          </Link>

          <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
            <Link onClick={onMenuToggle} className={`nav-link ${pathname === "/" ? "active" : ""}`} href="/">Home</Link>
            <Link onClick={onMenuToggle} className="nav-link" href="/#categories">Categories</Link>
            <Link onClick={onMenuToggle} className={`nav-link ${pathname.startsWith("/products") ? "active" : ""}`} href="/products">Shop</Link>
            {!isPending && !user ? (
              <>
                <Link onClick={onMenuToggle} className="nav-link" href="/login">Login</Link>
                <Link onClick={onMenuToggle} className="nav-link" href="/register">Register</Link>
              </>
            ) : null}
            {user ? (
              <Link onClick={onMenuToggle} className={`nav-link ${["/admin", "/manager", "/customer"].includes(pathname) ? "active" : ""}`} href={user.role === "admin" ? "/admin" : user.role === "store_manager" ? "/manager" : "/customer"}>
                Dashboard
              </Link>
            ) : null}
          </nav>

          <div className="header-actions">
            <label className="header-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                placeholder="Search groceries..."
                value={search}
                onChange={(event) => {
                  onSearchChange(event.target.value);
                  if (window.location.pathname === "/products") return;
                  if (window.location.pathname !== "/") {
                    router.push("/#products");
                  } else {
                    document.getElementById("products")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }
                }}
                aria-label="Search groceries"
              />
            </label>

            <button
              type="button"
              className="icon-button cart-button"
              aria-label={`Shopping cart, ${cartCount} items`}
              onClick={() => router.push("/cart")}
            >
              <Icon name="cart" />
              <span className="cart-count">{cartCount}</span>
            </button>

            {isPending ? (
              <span className="account-button" aria-label="Loading account">
                <Icon name="user" size={18} />
              </span>
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  className="account-button"
                  onClick={() => setAccountOpen((value) => !value)}
                  aria-expanded={accountOpen}
                  aria-label="Open account menu"
                >
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt=""
                      width={28}
                      height={28}
                      unoptimized
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#edf4e9] text-xs font-bold text-[#24583d]">
                      {initials || "U"}
                    </span>
                  )}
                  <span className="max-w-24 truncate">{user.name}</span>
                  <Icon name="chevron-down" size={15} />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white py-2 shadow-xl">
                    <div className="border-b border-[#e9ede7] px-4 py-3">
                      <p className="truncate text-sm font-bold text-[#202c24]">{user.name}</p>
                      <p className="truncate text-xs text-[#7d887f]">{user.email}</p>
                      <p className="mt-1 text-xs capitalize text-[#64816b]">
                        {user.role.replace("_", " ")}
                      </p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="block px-4 py-3 text-sm font-medium text-[#34463a] hover:bg-[#f4f7f1]"
                    >
                      My profile
                    </Link>
                    <button
                      type="button"
                      disabled={logoutMutation.isPending}
                      onClick={() => logoutMutation.mutate()}
                      className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      <Icon name="logout" size={16} />
                      {logoutMutation.isPending ? "Signing out..." : "Sign out"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link className="account-button" href="/login">
                <Icon name="user" size={18} />
                <span>Account</span>
              </Link>
            )}

            <button
              className="mobile-menu-button"
              onClick={onMenuToggle}
              aria-label="Toggle navigation"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
