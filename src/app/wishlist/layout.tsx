import type { ReactNode } from "react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { DashboardShell } from "@/components/layout/dashboard-shell";

const links = [
  { label: "Overview", href: "/customer" },
  { label: "My orders", href: "/customer#orders" },
  { label: "My wishlist", href: "/wishlist" },
  { label: "My cart", href: "/cart" },
  { label: "Shop", href: "/products" },
  { label: "Profile", href: "/profile" },
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppNavbar />
      <DashboardShell title="Customer" links={links}>{children}</DashboardShell>
    </>
  );
}
